const typeDefs = `#graphql
  type Task {
    id: ID
    title: String
    description: String
    difficulty: String 
    duration: Int
    status: String
    assignedTo: User
  }

  type User {
    id: ID
    username: String
    email: String
    role: String
  }

  type Query {
    # 1. Tareas por dificultad
    getTasksByDifficulty(difficulty: String!): [Task]
    
    # 2. Tareas sin asignar
    getUnassignedTasks: [Task]
    
    # 3. Tareas de un usuario específico
    getTasksByUser(userId: ID!): [Task]
    
    # 4. Tareas en un rango (ej: XS a M) o consulta personalizada
    getTasksByRange(min: String, max: String): [Task]
  }
`;

export { typeDefs };