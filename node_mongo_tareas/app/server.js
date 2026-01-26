import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import mongoose from 'mongoose';
import { createClient } from '@redis/client';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import kleur from 'kleur';

import { typeDefs } from '../typeDefs/typeDefs.js';
import { resolvers } from '../resolvers/resolvers.js';
import { validarJWT_GQL } from '../middlewares/validateJWT.js';

// Rutas REST
import authRoutes from '../routes/authRoutes.js';
import taskRoutes from '../routes/taskRoutes.js';
import { router as userRoutes } from '../routes/userRoutes.js';

class Server {

    constructor() {
        this.app = express();
        this.port = process.env.PORT;
        this.wsPort = process.env.WS_PORT;

        // ===== SERVIDOR HTTP (REST + GQL) =====
        this.server = createServer(this.app);

        // ===== SERVIDOR SOLO PARA SOCKETS =====
        this.serverWebSocket = createServer();

        this.io = new SocketServer(this.serverWebSocket, {
            cors: {
                origin: '*',
                methods: ['GET', 'POST', 'PUT', 'DELETE']
            }
        });

        this.paths = {
            auth: '/api/auth',
            tasks: '/api/tareas',
            users: '/api/usuarios',
            graphql: '/graphql'
        };

        this.redisClient = null;

        // ===== APOLLO SERVER =====
        this.serverGraphQL = new ApolloServer({
            typeDefs,
            resolvers,
            plugins: [{
                async requestDidStart() {
                    return {
                        async willSendResponse({ response, errors }) {
                            if (errors) {
                                response.body.singleResult.errors = errors.map(err => ({
                                    message: err.message
                                }));
                            }
                        }
                    };
                }
            }]
        });
    }

    /* =======================
       CONEXIONES
    ======================= */

    async conectarDB() {
        try {
            await mongoose.connect(process.env.DB_URL);
            console.log(kleur.green('✔ Base de datos conectada'));
        } catch (error) {
            console.error(kleur.red('❌ Error BD'), error);
        }
    }

    async conectarRedis() {
        try {
            this.redisClient = createClient({
                socket: {
                    host: process.env.REDIS_HOST,
                    port: process.env.REDIS_PORT 
                }
            });

            this.redisClient.on('error', err =>
                console.log(kleur.red('❌ Redis error:'), err)
            );

            await this.redisClient.connect();
            console.log(kleur.magenta('💾 Redis conectado'));
        } catch {
            console.log(kleur.yellow('⚠️ Redis no disponible, sigo sin caché'));
            this.redisClient = null;
        }
    }

    /* =======================
       MIDDLEWARES
    ======================= */

    middlewares() {
        // CORS ULTRA SIMPLE (como tu amigo)
        this.app.use(cors({
            origin: '*',
            methods: ['GET', 'POST', 'PUT', 'DELETE'],
            allowedHeaders: ['Content-Type', 'Authorization', 'x-token']
        }));

        this.app.use(express.json());
        this.app.use(express.static('public'));

        // Pasar io a las rutas REST
        this.app.use((req, res, next) => {
            req.io = this.io;
            next();
        });
    }

    applyGraphQLMiddleware() {
        this.app.use(
            this.paths.graphql,
            cors(),
            express.json(),
            (req, res, next) => {
                if (!req.body) req.body = {};
                next();
            },
            expressMiddleware(this.serverGraphQL, {
                context: async ({ req }) => {
                    const usuario = await validarJWT_GQL(req);
                    return {
                        usuario,
                        redisClient: this.redisClient
                    };
                }
            })
        );
    }

    /* =======================
       RUTAS REST
    ======================= */

    routes() {
        this.app.use(this.paths.auth, authRoutes);
        this.app.use(this.paths.tasks, taskRoutes(this.redisClient));
        this.app.use(this.paths.users, userRoutes);
    }

    /* =======================
       SOCKETS
    ======================= */

    sockets() {
        this.io.on('connection', (socket) => {
            console.log(kleur.cyan('🔌 Socket conectado:'), socket.id);

            socket.on('disconnect', () => {
                console.log(kleur.red('❌ Socket desconectado:'), socket.id);
            });
        });
    }

    /* =======================
       START
    ======================= */

    async start() {
        await this.conectarDB();
        await this.conectarRedis();
        await this.serverGraphQL.start();

        this.middlewares();
        this.routes();
        this.applyGraphQLMiddleware();
        this.sockets();

        this.listen();
    }

    listen() {
        this.server.listen(this.port, () => {
            console.log(kleur.green(`🚀 REST:    http://localhost:${this.port}/api/...`));
            console.log(kleur.blue(`🚀 GraphQL: http://localhost:${this.port}${this.paths.graphql}`));
        });

        this.serverWebSocket.listen(this.wsPort, () => {
            console.log(kleur.magenta(`⚡ SOCKETS: http://localhost:${this.wsPort}`));
        });
    }
}

export default Server;
