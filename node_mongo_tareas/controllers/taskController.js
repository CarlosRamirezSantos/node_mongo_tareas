import Task from '../models/taskMongoose.js';
import User from '../models/userMongoose.js';

const CACHE_KEY_ALL = 'tasks:all'; // Clave para la lista completa

const controller = {

    // --- LECTURA CON CACHÉ ---
    getAll: async (req, res, redisClient) => {
        try {
            // 1. Intentar leer de Redis
            if (redisClient) {
                const cachedTasks = await redisClient.get(CACHE_KEY_ALL);
                if (cachedTasks) {
                    console.log('🟢 Tareas obtenidas de Redis Cache');
                    return res.status(200).json(JSON.parse(cachedTasks));
                }
            }

            // 2. Si no hay caché, leer de MongoDB
            const tasks = await Task.find().populate('user', 'name email'); 

            // 3. Guardar en Redis (Expiración: 60 segundos)
            if (redisClient && tasks.length > 0) {
                await redisClient.setEx(CACHE_KEY_ALL, 60, JSON.stringify(tasks));
                console.log('🔵 Tareas guardadas en Redis');
            }

            if (tasks.length > 0) {
                res.status(200).json(tasks);
            } else {
                res.status(200).json({ msg: 'No se han encontrado registros' });
            }
        } catch (error) {
            console.error('❌ Error getting all tasks:', error);
            res.status(500).json({ msg: 'Error al obtener todas las tareas' });
        }
    },

    // --- ESCRITURA CON LIMPIEZA DE CACHÉ ---
    
    createTask: async (req, res, redisClient) => {
        try {
            const newTask = new Task(req.body);
            const savedTask = await newTask.save();

            // Sockets
            req.io.emit('server:newTask', savedTask);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
                console.log('🧹 Caché limpiada (Create)');
            }

            console.log('🔵 Task created successfully');
            res.status(201).json(savedTask);
        } catch (error) {
            console.error('❌ Error creating task:', error);
            res.status(500).json({ msg: 'Error al crear tarea' });
        }
    },

    updateTask: async (req, res, redisClient) => {
        try {
            const { id } = req.params;
            const updatedTask = await Task.findByIdAndUpdate(id, req.body, { new: true });
            if (!updatedTask) return res.status(404).json({ msg: 'Tarea no encontrada' });

            req.io.emit('server:taskUpdated', updatedTask);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
                console.log('🧹 Caché limpiada (Update)');
            }

            res.status(200).json(updatedTask);
        } catch (error) {
            console.error('❌ Error updating task:', error);
            res.status(500).json({ msg: 'Error al actualizar la tarea' });
        }
    },

    deleteTask: async (req, res, redisClient) => {
        try {
            const { id } = req.params;
            const task = await Task.findByIdAndDelete(id);
            if (!task) return res.status(404).json({ msg: 'Tarea no encontrada' });

            req.io.emit('server:taskDeleted', task);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
                console.log('🧹 Caché limpiada (Delete)');
            }

            res.status(200).json({ msg: 'Tarea eliminada', task });
        } catch (error) {
            console.error('❌ Error deleting task:', error);
            res.status(500).json({ msg: 'Error al eliminar la tarea' });
        }
    },

    takeTask: async (req, res, redisClient) => {
        try {
            const { id } = req.params;
            const task = await Task.findById(id);

            if (!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
            if (task.user) return res.status(400).json({ msg: 'Ya está asignada' });

            task.user = req.uid;
            task.status = 'PENDIENTE';
            await task.save();

            req.io.emit('server:taskAssigned', task);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
            }

            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error taking task:', error);
            res.status(500).json({ msg: 'Error al coger tarea' });
        }
    },

    releaseTask: async (req, res, redisClient) => {
        try {
            const { id } = req.params;
            const task = await Task.findOne({ _id: id, user: req.uid });
            if (!task) return res.status(404).json({ msg: 'No tienes esa tarea asignada' });

            task.user = null;
            task.status = 'PENDIENTE';
            await task.save();

            req.io.emit('server:taskReleased', task);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
            }

            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error releasing task:', error);
            res.status(500).json({ msg: 'Error al soltar la tarea' });
        }
    },

    changeStatus: async (req, res, redisClient) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const task = await Task.findOne({ _id: id, user: req.uid });
            if (!task) return res.status(403).json({ msg: 'No es tu tarea' });

            task.status = status;
            await task.save();

            req.io.emit('server:statusChange', task);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
            }

            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error changing status:', error);
            res.status(500).json({ msg: 'Error al cambiar estado' });
        }
    },

    assignTask: async (req, res, redisClient) => {
        try {
            const { idTarea, idUsuario } = req.body;

            const task = await Task.findByIdAndUpdate(
                idTarea,
                { user: idUsuario, status: 'PENDIENTE' },
                { new: true }
            );

            if (!task) return res.status(404).json({ msg: 'Tarea no encontrada' });

            req.io.emit('server:taskAssigned', task);

            // LIMPIAR CACHÉ
            if (redisClient) {
                await redisClient.del(CACHE_KEY_ALL);
            }

            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error assigning task:', error);
            res.status(500).json({ msg: 'Error al asignar tarea' });
        }
    },

    // --- RESTO DE FUNCIONES (SIN CACHÉ POR AHORA PARA SIMPLIFICAR) ---
    // (Reciben redisClient pero no lo usan, no pasa nada)

    getTask: async (req, res) => {
        try {
            const { id } = req.params;
            const task = await Task.findById(id).populate('user', 'name email');
            if (!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error getting task:', error);
            res.status(500).json({ msg: 'Error al obtener la tarea' });
        }
    },

    getAssignedTasks: async (req, res) => {
        try {
            const tasks = await Task.aggregate([
                { $match: { user: { $ne: null } } },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'user',
                        foreignField: '_id',
                        as: 'user_data'
                    }
                },
                { $unwind: '$user_data' }
            ]);
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error in assigned aggregate:', error);
            res.status(500).json({ msg: 'Error al obtener tareas asignadas' });
        }
    },

    getUnassignedOrdered: async (req, res) => {
        try {
            const tasks = await Task.find({ user: null }).sort({ duration: 1, difficulty: -1 });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error getting tasks:', error);
            res.status(500).json({ msg: 'Error al obtener tareas' });
        }
    },

    getMyTasks: async (req, res) => {
        try {
            const tasks = await Task.find({ user: req.uid });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error searching my tasks:', error);
            res.status(500).json({ msg: 'Error al buscar mis tareas' });
        }
    },

    getByDifficulty: async (req, res) => {
        try {
            const { nivel } = req.params;
            const tasks = await Task.find({ difficulty: nivel });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error filtering by difficulty:', error);
            res.status(500).json({ msg: 'Error al filtrar por dificultad' });
        }
    },

    getInDifficultyRange: async (req, res) => {
        try {
            const { min, max } = req.query;
            const tasks = await Task.find({ difficulty: { $gte: min, $lte: max } });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error in difficulty range:', error);
            res.status(500).json({ msg: 'Error en el rango' });
        }
    },

    getMaxDifficultyCount: async (req, res) => {
        try {
            const count = await Task.countDocuments({ difficulty: 'XL' });
            res.status(200).json({ msg: `Hay ${count} tareas de dificultad Máxima` });
        } catch (error) {
            console.error('❌ Error counting tasks:', error);
            res.status(500).json({ msg: 'Error al contar' });
        }
    },

    getUserTasks: async (req, res) => {
        try {
            const { idUsuario } = req.params;
            const tasks = await Task.find({ user: idUsuario });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error searching user tasks:', error);
            res.status(500).json({ msg: 'Error al buscar tareas del usuario' });
        }
    },

    getUserTasksByDifficulty: async (req, res) => {
        try {
            const { idUsuario, nivel } = req.params;
            const tasks = await Task.find({ user: idUsuario, difficulty: nivel });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error searching specific tasks:', error);
            res.status(500).json({ msg: 'Error al buscar tareas específicas' });
        }
    }
};

export default controller;