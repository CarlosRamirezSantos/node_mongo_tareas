import { Router } from 'express';
import { check } from 'express-validator';
import controller from '../controllers/taskController.js';
import { verifyToken } from '../middlewares/validateJWT.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateFields } from '../middlewares/validateFields.js'; //

const taskRoutes = (redisClient) => {
    
    const router = Router();

    router.get('/sin-asignar', verifyToken, (req, res) => 
        controller.getUnassignedOrdered(req, res, redisClient)
    );

    router.get('/max-dificultad', verifyToken, (req, res) => 
        controller.getMaxDifficultyCount(req, res, redisClient)
    );

    router.get('/rango', verifyToken, (req, res) => 
        controller.getInDifficultyRange(req, res, redisClient)
    );

    router.get('/dificultad/:nivel', verifyToken, (req, res) => 
        controller.getByDifficulty(req, res, redisClient)
    );

    router.get('/mis-tareas', verifyToken, (req, res) => 
        controller.getMyTasks(req, res, redisClient)
    );

    router.get('/usuario/:idUsuario', [
        verifyToken,
        check('idUsuario', 'No es un ID válido').isMongoId(),
        validateFields
    ], (req, res) => controller.getUserTasks(req, res, redisClient));

    router.get('/usuario/:idUsuario/dificultad/:nivel', [
        verifyToken,
        check('idUsuario', 'No es un ID válido').isMongoId(),
        validateFields
    ], (req, res) => controller.getUserTasksByDifficulty(req, res, redisClient));


    router.put('/coger/:id', [
        verifyToken,
        check('id', 'No es un ID válido').isMongoId(),
        validateFields
    ], (req, res) => controller.takeTask(req, res, redisClient));

    router.put('/soltar/:id', [
        verifyToken,
        check('id', 'No es un ID válido').isMongoId(),
        validateFields
    ], (req, res) => controller.releaseTask(req, res, redisClient));

    router.put('/estado/:id', [
        verifyToken,
        check('id', 'No es un ID válido').isMongoId(),
        check('status', 'El estado es obligatorio').not().isEmpty(),
        validateFields
    ], (req, res) => controller.changeStatus(req, res, redisClient));

    router.put('/asignar', [
        verifyToken, 
        isAdmin,
        check('idTarea', 'No es un ID de tarea válido').isMongoId(),
        check('idUsuario', 'No es un ID de usuario válido').isMongoId(),
        validateFields
    ], (req, res) => controller.assignTask(req, res, redisClient));

    router.get('/asignadas',
         verifyToken, 
         (req, res) => controller.getAssignedTasks(req, res, redisClient));

    router.route('/')
        .get(verifyToken, (req, res) => 
            controller.getAll(req, res, redisClient)
        )
        .post([
            verifyToken,
            isAdmin,
            check('title', 'El título de la tarea es obligatorio').not().isEmpty(),
            validateFields
        ], (req, res) => controller.createTask(req, res, redisClient));

    router.route('/:id')
        .get([
            verifyToken,
            check('id', 'No es un ID válido').isMongoId(),
            validateFields
        ], (req, res) => controller.getTask(req, res, redisClient))
        
        .put([
            verifyToken,
            check('id', 'No es un ID válido').isMongoId(),
            validateFields
        ], (req, res) => controller.updateTask(req, res, redisClient))
        
        .delete([
            verifyToken, 
            isAdmin,
            check('id', 'No es un ID válido').isMongoId(),
            validateFields
        ], (req, res) => controller.deleteTask(req, res, redisClient));

    return router;
}

export default taskRoutes;