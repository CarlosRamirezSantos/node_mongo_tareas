import jwt from 'jsonwebtoken';
// 1. IMPORTANTE: Importar el modelo para buscar en la BD
import User from '../models/userMongoose.js'; 

export const verifyToken = async (req, res, next) => { // 2. Añadido 'async'
    const token = req.header('x-token');

    if (!token) return res.status(401).json({ msg: 'No hay token en la petición' });

    try {
        // Asegúrate de que en tu .env se llama JWT_SECRET (o SECRET_KEY, revisalo)
        const { uid } = jwt.verify(token, process.env.JWT_SECRET);
        
        // 3. PASO CLAVE: Buscamos al usuario en la base de datos
        const user = await User.findById(uid);

        // 4. Comprobaciones de seguridad
        if (!user) {
            return res.status(401).json({ msg: 'Token no válido - usuario no existe en DB' });
        }

        if (user.state === false) { // Si el usuario está borrado/inactivo
            return res.status(401).json({ msg: 'Token no válido - usuario inactivo' });
        }

        // 5. Guardamos el usuario completo en la request
        // Esto es lo que necesita el Socket para no desconectarse
        req.user = user;
        req.uid = uid;
        req.roles = user.roles || [user.role]; // Por compatibilidad
        
        next();

    } catch (error) {
        console.log(error);
        return res.status(401).json({ msg: 'Token no válido' });
    }
};

export const validarJWT_GQL = async (req) => {
    const token = req.header('x-token');
    if (!token) return null;

    try {
        const { uid } = jwt.verify(token, process.env.JWT_SECRET);
        
        // También aquí es bueno verificar que exista
        const user = await User.findById(uid);
        if (!user || !user.state) return null;

        // Devolvemos el usuario completo para que GraphQL lo pueda usar
        return { uid, user }; 
    } catch (error) {
        return null;
    }
};