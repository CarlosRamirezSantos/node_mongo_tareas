import { 
    getUnassigned, 
    getMyTasks, 
    getByDifficulty, 
    getByRange, 
    getDifficultyCounter,
    assignTaskAdmin 
} from '../controllers/taskController_GQL.js';

// ... Previous imports ...

const resolvers_private = {
  Query: {
    // ... your other queries ...

    // 1. Tasks Without Assignment
    unassignedTasks: (_, __, context) => {
      if (!context.user) throw new Error('No autenticado');
      return getUnassigned();
    },

    // 2. My Tasks (Uses token ID)
    myTasks: (_, __, context) => {
      if (!context.user) throw new Error('No autenticado');
      return getMyTasks(context.user.uid);
    },

    // 3. By Difficulty
    tasksByDifficulty: (_, { nivel }, context) => {
      if (!context.user) throw new Error('No autenticado');
      return getByDifficulty(nivel);
    },

    // 4. By Range
    tasksByRange: (_, { min, max }, context) => {
      if (!context.user) throw new Error('No autenticado');
      return getByRange(min, max);
    },

    // Extra: Counter
    maxDifficultyTasks: (_, __, context) => {
       if (!context.user) throw new Error('No autenticado');
       return getDifficultyCounter();
    }
  },

  Mutation: {
    // ... other mutations ...

    // Assign Task (ONLY ADMIN/PROF)
    assignTask: (_, { idTarea, idUsuario }, context) => {
      // We verify role (adjust 'ADMIN' or 'prof' according to your BD)
      if (!context.user || !context.user.roles.includes('ADMIN')) {
         throw new Error('No tienes permisos de Administrador.');
      }
      return assignTaskAdmin(idTarea, idUsuario);
    }
  },
  
  // RESOLVE THE "usuario" FIELD INSIDE "Task" (POPULATE GQL)
  // This is magic: when you ask for the 'usuario' field inside a Task, GQL will automatically execute this
  Task: {
      user: async (parent) => {
          if (!parent.usuario) return null;
          // Import userGet from your userController_GQL
          const { userGet } = await import('../controllers/userController_GQL.js');
          return userGet(parent.usuario); 
      }
  }
};

export default resolvers_private;