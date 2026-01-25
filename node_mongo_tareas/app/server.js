import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { router as userRoutes } from '../routes/userRoutes.js';
import { router as authRoutes } from '../routes/authRoutes.js';
import { router as taskRoutes } from '../routes/taskRoutes.js';
import mongoose from 'mongoose';
import 'dotenv/config';

class Server {

    constructor() {
        this.app = express();
        this.port = process.env.PORT || 9090;
        this.server = createServer(this.app);
        this.io = new SocketServer(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        this.usersPath = '/api/usuarios';
        this.authPath = '/api/auth';
        this.taskPath = '/api/tareas';
        this.connectMongoose();
        this.middlewares();
        this.routes();
        this.sockets();
    }

    async connectMongoose() {
        try {
            await mongoose.connect(process.env.DB_URL);
            console.log('🔵 Successful connection to MongoDB');
        } catch (error) {
            console.log('Error connecting to Mongo:', error);
        }
    }

    middlewares() {

        this.app.use(cors());

        this.app.use(express.json());

        this.app.use(express.static('public'));

        this.app.set('io', this.io); 
    }

    routes() {
        this.app.use(this.usersPath, userRoutes);
        this.app.use(this.authPath, authRoutes);
        this.app.use(this.taskPath, taskRoutes);
    }

    sockets() {
        this.io.on('connection', (socket) => {
            console.log('Client connected', socket.id);
            
            socket.on('disconnect', () => {
                console.log('Client disconnected');
            });
        });
    }

    listen() {
        this.server.listen(this.port, () => {
            console.log(`🟢 Server + Sockets listening on: ${this.port}`);
        });
    }
}

export default Server;