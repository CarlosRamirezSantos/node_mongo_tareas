import Task from '../models/taskMongoose.js';
import User from '../models/userMongoose.js';

const controller = {

    getAll: async (req, res) => {
        try {
            const tasks = await Task.find().populate('user', 'name email'); 
            
            if (tasks.length > 0) {
                console.log('🔵 Task list (with populate) correct!');
                res.status(200).json(tasks);
            } else {
                console.log('⚠️ No registered tasks!');
                res.status(200).json({ 'msg': 'No se han encontrado registros' });
            }
        } catch (error) {
            console.error('❌ Error getting all tasks:', error);
            res.status(500).json({ msg: 'Error al obtener todas las tareas' });
        }
    },

    getTask: async (req, res) => {
        try {
            const { id } = req.params;
            const task = await Task.findById(id).populate('user', 'name email');
            
            if (task) {
                console.log('🔵 Task found!');
                res.status(200).json(task);
            } else {
                console.log('⚠️ Task not found!');
                res.status(404).json({ msg: 'Tarea no encontrada' });
            }
        } catch (error) {
            console.error('❌ Error getting task:', error);
            res.status(500).json({ msg: 'Error al obtener la tarea' });
        }
    },

    updateTask: async (req, res) => {
        try {
            const { id } = req.params;
            const updatedTask = await Task.findByIdAndUpdate(id, req.body, { new: true });
            
            if (updatedTask) {
                console.log('🔵 Task updated correctly!');
                res.status(200).json(updatedTask);
            } else {
                console.log('⚠️ Task not found to update!');
                res.status(404).json({ msg: 'Tarea no encontrada' });
            }
        } catch (error) {
            console.error('❌ Error updating task:', error);
            res.status(500).json({ msg: 'Error al actualizar la tarea' });
        }
    },

    getAssignedTasks: async (req, res) => {
        try {
            const tasks = await Task.aggregate([
                {
                    $match: { user: { $ne: null } } 
                },
                {
                    $lookup: {
                        from: 'users',       
                        localField: 'user',  
                        foreignField: '_id',    
                        as: 'user_data' 
                    }
                },
                {

                    $unwind: '$user_data'
                }
            ]);

            if (tasks.length > 0) {
                console.log('🔵 Assigned tasks query (Aggregate without project) correct');
                res.status(200).json(tasks);
            } else {
                console.log('⚠️ No assigned tasks right now');
                res.status(200).json([]);
            }

        } catch (error) {
            console.error('❌ Error in assigned aggregate:', error);
            res.status(500).json({ msg: 'Error al obtener tareas asignadas' });
        }
    },

    getUnassignedOrdered: async (req, res) => {
        try {
            const tasks = await Task.find({ user: null })
                                    .sort({ duration: 1, difficulty: -1 });
            
            if (tasks.length > 0) {
                console.log('🔵 Unassigned query completed successfully');
                res.status(200).json(tasks);
            } else {
                console.log('⚠️ No unassigned tasks');
                res.status(200).json([]);
            }

        } catch (error) {
            console.error('❌ Error getting tasks:', error);
            res.status(500).json({ msg: 'Error al obtener tareas' });
        }
    },

    createTask: async (req, res) => {
        try {
            const newTask = new Task(req.body);
            const savedTask = await newTask.save();
            
            const io = req.app.get('io');
            io.emit('server:newTask', savedTask);
            
            console.log('🔵 Task created successfully:', savedTask);
            res.status(201).json(savedTask);
        } catch (error) {
            console.error('❌ Error creating task:', error);
            res.status(500).json({ msg: 'Error al crear tarea' });
        }
    },

    getMisTareas: async (req, res) => {
        try {
            const tasks = await Task.find({ user: req.uid });
            res.json(tasks);
        } catch (error) {
            console.error('❌ Error searching my tasks:', error);
            res.status(500).json({ msg: 'Error al buscar mis tareas' });
        }
    },

    takeTask: async (req, res) => {
        try {
            const { id } = req.params;
            const task = await Task.findById(id);
            
            if (!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
            if (task.user) return res.status(400).json({ msg: 'Ya está asignada' });

            task.user = req.uid;
            task.status = 'PENDIENTE';
            await task.save();

            const io = req.app.get('io');
            io.emit('server:taskAssigned', task);
            
            console.log('🔵 Task assigned correctly (Take)');
            res.status(200).json(task);
        } catch (error) { 
            console.error('❌ Error taking task:', error);
            res.status(500).json({ msg: 'Error al coger tarea' }); 
        }
    },

    releaseTask: async (req, res) => {
        try {
            const { id } = req.params;
            const task = await Task.findOne({ _id: id, user: req.uid });

            if (!task) {
                return res.status(404).json({ msg: 'No tienes esa tarea asignada (o no existe)' });
            }

            task.user = null;
            task.status = 'PENDIENTE';
            await task.save();

            const io = req.app.get('io');
            io.emit('server:taskReleased', task); 
            
            console.log('🔵 Task released correctly (Release)');
            res.status(200).json(task);
        } catch (error) {
            console.error('❌ Error releasing task:', error);
            res.status(500).json({ msg: 'Error al soltar la tarea' });
        }
    },

    changeStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const task = await Task.findOne({ _id: id, user: req.uid });
            
            if(!task) return res.status(403).json({ msg: 'No es tu tarea' });

            task.status = status;
            await task.save();

            const io = req.app.get('io');
            io.emit('server:statusChange', task);
            
            console.log('🔵 Status changed correctly to:', status);
            res.status(200).json(task);
        } catch (error) { 
            console.error('❌ Error changing status:', error);
            res.status(500).json({ msg: 'Error al cambiar estado' }); 
        }
    },

    assignTask: async (req, res) => {
        const { idTarea, idUsuario } = req.body;
        try {
            const task = await Task.findByIdAndUpdate(
                idTarea, 
                { user: idUsuario, status: 'PENDIENTE' },
                { new: true }
            );
            const io = req.app.get('io');
            io.emit('server:taskAssigned', task);
            console.log('🔵 Task assigned manually by Admin');
            res.status(200).json(task);
        } catch (error) { 
            console.error('❌ Error assigning task:', error);
            res.status(500).json({ error: error }); 
        }
    },

    deleteTask: async (req, res) => {
        try {
            const { id } = req.params;
            const task = await Task.findByIdAndDelete(id);
            if (task) {
                console.log('🔵 Task deleted correctly!');
                res.status(200).json({ msg: 'Tarea eliminada', task });
            } else {
                console.log('⚠️ Task not found to delete!');
                res.status(404).json({ msg: 'Tarea no encontrada' });
            }
        } catch (error) {
            console.error('❌ Error deleting task:', error);
            res.status(500).json({ msg: 'Error al eliminar la tarea' });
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
            const tasks = await Task.find({ 
                difficulty: { $gte: min, $lte: max } 
            });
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
            const tasks = await Task.find({ 
                user: idUsuario,
                difficulty: nivel 
            });
            res.status(200).json(tasks);
        } catch (error) {
            console.error('❌ Error searching specific tasks:', error);
            res.status(500).json({ msg: 'Error al buscar tareas específicas' });
        }
    }
};

export default controller;