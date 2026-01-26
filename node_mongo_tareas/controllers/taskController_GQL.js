import Task from '../models/taskMongoose.js';
const CACHE_PREFIX = "tasks:gql:";


export const getTasksByDifficultyGQL = async (difficulty, context) => {
    const { redisClient } = context || {}; 
    const key = `${CACHE_PREFIX}difficulty:${difficulty}`;

    try {

        if (redisClient) {
            const cached = await redisClient.get(key);
            if (cached) {
                console.log(`🚀 Cache GQL (Dificultad ${difficulty}) usado`);
                return JSON.parse(cached);
            }
        }

        console.log("🐢 Consultando MongoDB (Dificultad)...");
        const tasks = await Task.find({ difficulty: difficulty }).populate('user');

        if (redisClient) {
            await redisClient.setEx(key, process.env.CACHE_TTL, JSON.stringify(tasks));
        }

        return tasks;
    } catch (error) {
        throw new Error("Error al obtener tareas por dificultad: " + error.message);
    }
};

export const getUnassignedTasksGQL = async (context) => {
    const { redisClient } = context || {};
    const key = `${CACHE_PREFIX}unassigned`;

    try {
        if (redisClient) {
            const cached = await redisClient.get(key);
            if (cached) {
                console.log(`🚀 Cache GQL (Sin Asignar) usado`);
                return JSON.parse(cached);
            }
        }

        console.log("🐢 Consultando MongoDB (Sin Asignar)...");
        const tasks = await Task.find({
            $or: [{ user: null }, { user: { $exists: false } }]
        })
        .sort({ duration: 1, difficulty: 1 })
        .populate('user');

        if (redisClient) {
            await redisClient.setEx(key, process.env.CACHE_TTL, JSON.stringify(tasks));
        }

        return tasks;
    } catch (error) {
        throw new Error("Error al obtener tareas sin asignar: " + error.message);
    }
};

export const getTasksByUserGQL = async (userId, context) => {
    const { redisClient } = context || {};
    const key = `${CACHE_PREFIX}user:${userId}`;

    try {

        if (redisClient) {
            const cached = await redisClient.get(key);
            if (cached) {
                console.log(`🚀 Cache GQL (Usuario ${userId}) usado`);
                return JSON.parse(cached);
            }
        }

        console.log("🐢 Consultando MongoDB (Usuario)...");
        const tasks = await Task.find({ user: userId }).populate('user');

        if (redisClient) {
            await redisClient.setEx(key, process.env.CACHE_TTL, JSON.stringify(tasks));
        }

        return tasks;
    } catch (error) {
        throw new Error("Error al obtener tareas del usuario: " + error.message);
    }
};

export const getTasksByRangeGQL = async (min, max, context) => {
    const { redisClient } = context || {};
    const key = `${CACHE_PREFIX}range:${min}-${max}`;

    try {
        const levels = ['XS', 'S', 'M', 'L', 'XL'];
        const minIndex = levels.indexOf(min);
        const maxIndex = levels.indexOf(max);

        if (minIndex === -1 || maxIndex === -1) {
            throw new Error("Dificultad no válida. Usa: XS, S, M, L, XL");
        }

        if (redisClient) {
            const cached = await redisClient.get(key);
            if (cached) {
                console.log(`🚀 Cache GQL (Rango ${min}-${max}) usado`);
                return JSON.parse(cached);
            }
        }

        const selectedLevels = levels.slice(minIndex, maxIndex + 1);
        console.log("🐢 Consultando MongoDB (Rango)...");
        
        const tasks = await Task.find({ difficulty: { $in: selectedLevels } }).populate('user');

        if (redisClient) {
            await redisClient.setEx(key, process.env.CACHE_TTL, JSON.stringify(tasks));
        }

        return tasks;
    } catch (error) {
        throw new Error("Error al filtrar por rango: " + error.message);
    }
};