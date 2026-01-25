import { gql } from 'graphql-tag';

const typeDefs = gql`

  # ... (Your Person, Comment, etc. types stay the same) ...

  # New Task Type
  type Task {
    id: ID
    titulo: String
    descripcion: String
    duracion: Int
    dificultad: String
    estado: String
    usuario: Person  # Relationship with Person type
  }

  type Query {
    # ... (What you already had) ...
    
    # 4 NEW TASK QUERIES
    unassignedTasks: [Task]
    myTasks: [Task]
    tasksByDifficulty(nivel: String!): [Task]
    tasksByRange(min: Int!, max: Int!): [Task]
    
    # Extra (Counter)
    maxDifficultyTasks: Int 
    # Extra (Tasks of another user)
    userTasks(idUsuario: ID!): [Task]
  }

  type Mutation {
    # ... (What you already had) ...
    
    # Manual assignment
    assignTask(idTarea: ID!, idUsuario: ID!): Task
  }
`
export default typeDefs;