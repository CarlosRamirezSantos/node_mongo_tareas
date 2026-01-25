import Task from '../models/taskMongoose.js';
import User from '../models/userMongoose.js';

export const getUnassigned = async () => {
    try {
        const tasks = await Task.find({ user: null })
                                .sort({ duration: 1, difficulty: -1 });
        return tasks;
    } catch (error) {
        throw new Error('Error al buscar tareas sin asignar: ' + error.message);
    }
};

export const getMyTasks = async (uid) => {
    try {
        const tasks = await Task.find({ user: uid });
        return tasks;
    } catch (error) {
        throw new Error('Error al buscar tus tareas: ' + error.message);
    }
};

export const getByDifficulty = async (level) => {
    try {
        const tasks = await Task.find({ difficulty: level });
        return tasks;
    } catch (error) {
        throw new Error('Error al filtrar por dificultad: ' + error.message);
    }
};

export const getByRange = async (min, max) => {
    try {
        const tasks = await Task.find({ 
            duration: { $gte: min, $lte: max } 
        });
        return tasks;
    } catch (error) {
        throw new Error('Error al filtrar por rango: ' + error.message);
    }
};

export const getDifficultyCounter = async () => {
    try {
        const count = await Task.countDocuments({ difficulty: 'XL' });
        return count;
    } catch (error) {
        throw new Error('Error al contar tareas difíciles: ' + error.message);
    }
};


export const assignTaskAdmin = async (idTask, idUser) => {
    try {
        const task = await Task.findByIdAndUpdate(
            idTask, 
            { user: idUser, status: 'PENDIENTE' }, 
            { new: true }
        ).populate('user');
        
        if (!task) throw new Error("Task not found");
        return task;
    } catch (error) {
        throw new Error('Error al asignar tarea: ' + error.message);
    }
};