import { Router } from 'express';
import pkg from 'express-validator';


import authController from '../controllers/authController.js';
import { validateFields } from '../middlewares/validarCampos.js';

const { check } = pkg;
export const router = Router();

router.post('/login', [

    check('email', 'El correo es obligatorio').isEmail(),
    check('password', 'La contraseña es obligatoria').not().isEmpty(),
    validateFields
], authController.login);

router.post('/register', [
    check('name', 'El nombre es obligatorio').not().isEmpty(),
    check('email', 'El correo no es válido').isEmail(),
    check('password', 'El password debe tener más de 6 letras').isLength({ min: 6 }),
    validateFields
], authController.register);

router.post('/google', [
    check('id_token', 'El id_token es necesario').not().isEmpty(),
    validateFields
], authController.googleSignIn);

export default router;