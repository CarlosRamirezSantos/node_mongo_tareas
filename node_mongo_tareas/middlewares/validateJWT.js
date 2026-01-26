import jwt from 'jsonwebtoken';
import User from '../models/userMongoose.js'; 

export const verifyToken = async (req, res, next) => { 
    const token = req.header('x-token');

    if (!token) return res.status(401).json({ msg: 'No hay token en la petición' });

    try {
        const { uid } = jwt.verify(token, process.env.JWT_SECRET);
        
        const user = await User.findById(uid);

        if (!user) {
            return res.status(401).json({ msg: 'Token no válido - usuario no existe en DB' });
        }

        if (user.state === false) { 
            return res.status(401).json({ msg: 'Token no válido - usuario inactivo' });
        }

        req.user = user;
        req.uid = uid;
        req.roles = user.roles || [user.role]; 
        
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
        
        const user = await User.findById(uid);
        if (!user || !user.state) return null;


        return { uid, user }; 
    } catch (error) {
        return null;
    }
};