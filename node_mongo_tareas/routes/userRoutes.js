import { Router } from 'express';
import pkg from 'express-validator';
import controller from '../controllers/userController.js';

import { verifyToken } from '../middlewares/validateJWT.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateFields } from '../middlewares/validateFields.js';
const { check } = pkg;
export const router = Router();

router.post('/seed', [verifyToken, isAdmin], controller.seedUsers);

router.route('/')
    .get([
        verifyToken, 
        isAdmin,
        validateFields
    ], controller.usersGet)
    
    .post([
        check('name', 'El nombre es obligatorio').not().isEmpty(),
        check('password', 'El password debe tener más de 6 letras').isLength({ min: 6 }),
        check('email', 'El correo no es válido').isEmail(),
        verifyToken,
        isAdmin,
        validateFields
    ], controller.usersPost);

router.route('/:id')
    
    .get([
        verifyToken,
        check('id', 'No es válido el ID').isMongoId(),
        validateFields
    ], controller.userGet)

    .put([
        verifyToken, 
        isAdmin,
        check('id', 'No es válido el ID').isMongoId(),
        check('role', 'No es un rol válido').optional().isIn(['ADMIN', 'USER']),
        validateFields
    ], controller.usersPut)

    .delete([
        verifyToken, 
        isAdmin,
        check('id', 'No es válido el ID').isMongoId(),
        validateFields
    ], controller.usersDelete);

export default router;