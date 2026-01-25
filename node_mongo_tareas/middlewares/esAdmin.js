export const isAdmin = (req, res, next) => {


    if (!req.roles.includes('ADMIN')) {
        return res.status(403).json({ msg: 'No tienes permisos de administrador' });
    }
    next();
};