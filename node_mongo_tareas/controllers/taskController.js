import Task from "../models/taskMongoose.js";
import User from "../models/userMongoose.js";

const CACHE_KEY_ALL = "tasks:all";

const controller = {
  getAll: async (req, res, redisClient) => {
    try {
      if (redisClient) {
        const cachedTasks = await redisClient.get(CACHE_KEY_ALL);
        if (cachedTasks) {
          return res.status(200).json(JSON.parse(cachedTasks));
        }
      }

      const tasks = await Task.find().populate("user", "name email");

      if (redisClient && tasks.length > 0) {
        await redisClient.setEx(CACHE_KEY_ALL, 60, JSON.stringify(tasks));
      }

      if (tasks.length > 0) {
        res.status(200).json(tasks);
      } else {
        res.status(200).json({ msg: "No se han encontrado registros" });
      }
    } catch (error) {
      res.status(500).json({ msg: "Error al obtener todas las tareas" });
    }
  },

  createTask: async (req, res, redisClient) => {
    try {
      const newTask = new Task(req.body);
      const savedTask = await newTask.save();

      req.io.emit("server:newTask", savedTask);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(201).json(savedTask);
    } catch (error) {
      res.status(500).json({ msg: "Error al crear tarea" });
    }
  },

  updateTask: async (req, res, redisClient) => {
    try {
      const { id } = req.params;
      const updatedTask = await Task.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      if (!updatedTask)
        return res.status(404).json({ msg: "Tarea no encontrada" });

      req.io.emit("server:taskUpdated", updatedTask);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json(updatedTask);
    } catch (error) {
      res.status(500).json({ msg: "Error al actualizar la tarea" });
    }
  },

  deleteTask: async (req, res, redisClient) => {
    try {
      const { id } = req.params;
      const task = await Task.findByIdAndDelete(id);
      if (!task) return res.status(404).json({ msg: "Tarea no encontrada" });

      req.io.emit("server:taskDeleted", task);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json({ msg: "Tarea eliminada", task });
    } catch (error) {
      res.status(500).json({ msg: "Error al eliminar la tarea" });
    }
  },

  takeTask: async (req, res, redisClient) => {
    try {
      const { id } = req.params;
      const task = await Task.findById(id);

      if (!task) return res.status(404).json({ msg: "Tarea no encontrada" });
      if (task.user) return res.status(400).json({ msg: "Ya está asignada" });

      task.user = req.uid;
      task.status = "PENDIENTE";
      await task.save();

      req.io.emit("server:taskAssigned", task);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json(task);
    } catch (error) {
      res.status(500).json({ msg: "Error al coger tarea" });
    }
  },

  releaseTask: async (req, res, redisClient) => {
    try {
      const { id } = req.params;
      const task = await Task.findOne({ _id: id, user: req.uid });
      if (!task)
        return res.status(404).json({ msg: "No tienes esa tarea asignada" });

      task.user = null;
      task.status = "PENDIENTE";
      await task.save();

      req.io.emit("server:taskReleased", task);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json(task);
    } catch (error) {
      res.status(500).json({ msg: "Error al soltar la tarea" });
    }
  },

  changeStatus: async (req, res, redisClient) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const task = await Task.findOne({ _id: id, user: req.uid });
      if (!task) return res.status(403).json({ msg: "No es tu tarea" });

      task.status = status;
      await task.save();

      req.io.emit("server:statusChange", task);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json(task);
    } catch (error) {
      res.status(500).json({ msg: "Error al cambiar estado" });
    }
  },

  assignTask: async (req, res, redisClient) => {
    try {
      const { idTarea, idUsuario } = req.body;

      const task = await Task.findByIdAndUpdate(
        idTarea,
        { user: idUsuario, status: "PENDIENTE" },
        { new: true },
      );

      if (!task) return res.status(404).json({ msg: "Tarea no encontrada" });

      req.io.emit("server:taskAssigned", task);

      if (redisClient) {
        await redisClient.del(CACHE_KEY_ALL);
      }

      res.status(200).json(task);
    } catch (error) {
      res.status(500).json({ msg: "Error al asignar tarea" });
    }
  },

  getTask: async (req, res) => {
    try {
      const { id } = req.params;
      const task = await Task.findById(id).populate("user", "name email");
      if (!task) return res.status(404).json({ msg: "Tarea no encontrada" });
      res.status(200).json(task);
    } catch (error) {
      res.status(500).json({ msg: "Error al obtener la tarea" });
    }
  },

  getAssignedTasks: async (req, res) => {
    try {
      const tasks = await Task.aggregate([
        { $match: { user: { $ne: null } } },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user_data",
          },
        },
        { $unwind: "$user_data" },
      ]);
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al obtener tareas asignadas" });
    }
  },

  getUnassignedOrdered: async (req, res) => {
    try {
      const tasks = await Task.find({ user: null }).sort({
        duration: 1,
        difficulty: -1,
      });
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al obtener tareas" });
    }
  },

  getMyTasks: async (req, res) => {
    try {
      const tasks = await Task.find({ user: req.uid });
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al buscar mis tareas" });
    }
  },

  getByDifficulty: async (req, res) => {
    try {
      const { nivel } = req.params;
      const tasks = await Task.find({ difficulty: nivel });
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al filtrar por dificultad" });
    }
  },

  getInDifficultyRange: async (req, res) => {
    try {
      const { min, max } = req.query;
      const order = ["XS", "S", "M", "L", "XL"];

      const minIndex = order.indexOf(min);
      const maxIndex = order.indexOf(max);

      if (minIndex === -1 || maxIndex === -1) {
        return res.status(400).json({ msg: "Dificultad inválida" });
      }

      if (minIndex > maxIndex) {
        return res.status(400).json({ msg: "El rango es incorrecto" });
      }

      const validValues = order.slice(minIndex, maxIndex + 1);

      const tasks = await Task.find({
        difficulty: { $in: validValues },
      });

      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error en el rango" });
    }
  },

  getMaxDifficultyCount: async (req, res) => {
    try {
      const count = await Task.countDocuments({ difficulty: "XL" });
      res.status(200).json({ msg: `Hay ${count} tareas de dificultad Máxima` });
    } catch (error) {
      res.status(500).json({ msg: "Error al contar" });
    }
  },

  getUserTasks: async (req, res) => {
    try {
      const { idUsuario } = req.params;
      const tasks = await Task.find({ user: idUsuario });
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al buscar tareas del usuario" });
    }
  },

  getUserTasksByDifficulty: async (req, res) => {
    try {
      const { idUsuario, nivel } = req.params;
      const tasks = await Task.find({ user: idUsuario, difficulty: nivel });
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).json({ msg: "Error al buscar tareas específicas" });
    }
  },
};

export default controller;