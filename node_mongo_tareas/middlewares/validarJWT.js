import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    const token = req.header('x-token');
    if (!token) return res.status(401).json({ msg: 'No hay token en la petición' });

    try {
        const { uid, roles } = jwt.verify(token, process.env.JWT_SECRET);
        req.uid = uid;
        req.roles = roles;
        next();
    } catch (error) {
        return res.status(401).json({ msg: 'Token no válido' });
    }
};


export const validarJWT_GQL = async (req) => {
    const token = req.header('x-token');
    if (!token) return null;
    try {
        const { uid } = jwt.verify(token, process.env.SECRETORPRIVATEKEY);
        return { uid }; 
    } catch (error) {
        return null;
    }
};

