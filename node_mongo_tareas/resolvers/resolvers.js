import { 
    getTasksByDifficultyGQL, 
    getUnassignedTasksGQL, 
    getTasksByUserGQL,
    getTasksByRangeGQL 
} from '../controllers/taskController_GQL.js';

// Ejemplo de cómo llamar a las funciones nuevas:
const resolvers = {
    Query: {
        getTasksByDifficulty: (_, args, context) => getTasksByDifficultyGQL(args.difficulty, context),
        getUnassignedTasks: (_, __, context) => getUnassignedTasksGQL(context),
        getTasksByUser: (_, args, context) => getTasksByUserGQL(args.userId, context),
        getTasksByRange: (_, args, context) => getTasksByRangeGQL(args.min, args.max, context)
    }
};

export { resolvers };