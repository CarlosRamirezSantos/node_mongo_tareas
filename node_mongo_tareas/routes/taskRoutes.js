import { Router } from 'express';
import pkg from 'express-validator';
import controller from '../controllers/taskController.js';

import { verifyToken } from '../middlewares/validarJWT.js';
import { isAdmin } from '../middlewares/esAdmin.js'; 
import { validateFields } from '../middlewares/validarCampos.js';

const { check } = pkg;

export const router = Router();

router.get('/sin-asignar', verifyToken, controller.getUnassignedOrdered);
router.get('/max-dificultad',verifyToken, controller.getMaxDifficultyCount);
router.get('/rango',verifyToken, controller.getInDifficultyRange);
router.get('/dificultad/:nivel', verifyToken, controller.getByDifficulty);
router.get('/mis-tareas', verifyToken, controller.getMisTareas);

router.get('/usuario/:idUsuario', [
    verifyToken,
    check('idUsuario', 'No es un ID válido').isMongoId(),
    validateFields
], controller.getUserTasks);

router.get('/usuario/:idUsuario/dificultad/:nivel', [
    verifyToken,
    check('idUsuario', 'No es un ID válido').isMongoId(),
    validateFields
], controller.getUserTasksByDifficulty);


router.put('/coger/:id', [
    verifyToken,
    check('id', 'No es un ID válido').isMongoId(),
    validateFields
], controller.takeTask);


router.put('/soltar/:id', [
    verifyToken,
    check('id', 'No es un ID válido').isMongoId(),
    validateFields
], controller.releaseTask);

router.put('/estado/:id', [
    verifyToken,
    check('id', 'No es un ID válido').isMongoId(),
    check('status', 'El estado es obligatorio').not().isEmpty(),
    validateFields
], controller.changeStatus);

router.put('/asignar', [
    verifyToken, 
    isAdmin,
    check('idTarea', 'No es un ID de tarea válido').isMongoId(),
    check('idUsuario', 'No es un ID de usuario válido').isMongoId(),
    validateFields
], controller.assignTask);


router.route('/')
    .get(verifyToken, controller.getAll)

    .post([
        verifyToken,
        isAdmin,
        check('title', 'El título de la tarea es obligatorio').not().isEmpty(),
        validateFields
    ], controller.createTask);

router.route('/:id')
    .get([
        verifyToken,
        check('id', 'No es un ID válido').isMongoId(),
        validateFields
    ], controller.getTask)
    
    .put([
        verifyToken,
        check('id', 'No es un ID válido').isMongoId(),
        validateFields
    ], controller.updateTask)
    
    .delete([
        verifyToken, 
        isAdmin,
        check('id', 'No es un ID válido').isMongoId(),
        validateFields
    ], controller.deleteTask);

export default router;