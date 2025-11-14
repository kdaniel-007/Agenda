const jwt = require("jsonwebtoken");
const Event = require("../models/Events");
const CoOwner = require("../models/CoOwnnersEvents");
const Tasks = require("../models/Tasks");
const SubTasks = require("../models/SubTasks");
const UserLogged = require("../models/UserLogged");

//CRUD EVENTOS
const CreateEvent = async (req, res) => {
  try {
    const {
      idEvent,
      nameEvent,
      descriptionEvent,
      startDate,
      endDate,
      priority,
      notification,
      ownerId,
    } = req.body;
    const newEvent = new Event({
      idEvent,
      nameEvent,
      descriptionEvent,
      startDate,
      endDate,
      priority,
      notification,
      ownerId,
    });
    await newEvent.save();
    return res.status(201).json({
      mensaje: "Evento registrado exitosamente: " + JSON.stringify(req.body),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};
const getEvents = async (req, res) => {
  try {
    const { uidFirebase } = req.params;

    // Verificar si el usuario existe
    const user = await UserLogged.findOne({ uidFirebase });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Buscar eventos creados por el usuario
    const ownEvents = await Event.find({ ownerId: uidFirebase });

    // Buscar eventos compartidos (co-owner)
    const sharedEventLinks = await CoOwner.find({ idUser: uidFirebase });
    const sharedEventIds = sharedEventLinks.map((e) => Number(e.idEvent));

    const sharedEvents = await Event.find({ idEvent: { $in: sharedEventIds } });

    // Unir eventos y eliminar duplicados
    const allEvents = [...ownEvents, ...sharedEvents];
    const uniqueEvents = Array.from(
      new Map(allEvents.map((e) => [e.idEvent, e])).values()
    );

    // Cargar tareas y subtareas para cada evento en paralelo
    const eventsWithTasks = await Promise.all(
      uniqueEvents.map(async (event) => {
        const tasks = await Tasks.find({ idEvent: event.idEvent });

        // Para cada tarea, cargar subtareas
        const tasksWithSubtasks = await Promise.all(
          tasks.map(async (task) => {
            const subtasks = await SubTasks.find({ idTask: task.idTask });
            return { ...task.toObject(), subtasks };
          })
        );

        // Añadir el arreglo de tareas al evento
        return { ...event.toObject(), tasks: tasksWithSubtasks };
      })
    );

    //Responder con el árbol completo
    res.json(eventsWithTasks);
  } catch (error) {
    console.error("Error al obtener eventos:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};
//CRUD CO PROPIETARIOS
const CreateCoOwner = async (req, res) => {
  try {
    const { idUser, idEvent } = req.body;
    const newEvent = new CoOwner({ idUser, idEvent });
    await newEvent.save();
    return res.status(201).json({
      mensaje: "CoOwner Guardado",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};
//CRUD TAREAS
const CreateTaskForEvent = async (req, res) => {
  try {
    const {
      idTask,
      nameTask,
      description,
      startDate,
      endDate,
      Assignee,
      priority,
      idEvent,
      idEventGoogle, 
    } = req.body;

    const EventExisted = await Event.findOne({ idEvent });
    if (EventExisted) {
      const finalIdEventGoogle =
        typeof idEventGoogle === "number" ? idEventGoogle : 0;

      const newEvent = new Tasks({
        idTask,
        nameTask,
        description,
        startDate,
        endDate,
        Assignee,
        priority,
        idEvent,
        idEventGoogle: finalIdEventGoogle, 
      });

      await newEvent.save();
      return res.status(201).json({
        mensaje: "Tarea Guardada",
      });
    } else {
      return res
        .status(400)
        .json({ mensaje: "El evento que deseas asociar a la tarea no existe" });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};


//CRUD SUB TAREAS
const CreateSubtaskForEvent = async (req, res) => {
  try {
    const { idSubtask, nameSubtask, startDate, endDate, Assignee, idTask } =
      req.body;

    const TaskExisted = await Tasks.findOne({ idTask });
    if (TaskExisted) {
      // Usamos el mismo idEventGoogle que tiene la tarea padre
      const finalIdEventGoogle =
        typeof TaskExisted.idEventGoogle === "number"
          ? TaskExisted.idEventGoogle
          : 0;

      const newEvent = new SubTasks({
        idSubtask,
        nameSubtask,
        startDate,
        endDate,
        Assignee,
        idTask,
        idEventGoogle: finalIdEventGoogle, 
      });

      await newEvent.save();
      return res.status(201).json({
        mensaje: "Subtarea Guardada",
      });
    } else {
      return res.status(400).json({
        mensaje: "La subtarea que deseas asociar a la tarea no existe",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};


// Controlador para actualizar una tarea
const updateTask = async (req, res) => {
  try {
    const { taskId, ...updatedFields } = req.body;

    if (!taskId) {
      return res.status(400).json({ message: "Falta el campo taskId." });
    }

    // Buscamos y actualizamos
    const updatedTask = await Tasks.findOneAndUpdate(
      { idTask: taskId }, 
      { $set: updatedFields }, 
      { new: true } 
    );

    if (!updatedTask) {
      return res.status(404).json({ message: "Tarea no encontrada." });
    }

    res.json({
      message: "Tarea actualizada correctamente.",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Error al actualizar la tarea:", error);
    res.status(500).json({
      message: "Error al actualizar la tarea.",
      error: error.message,
    });
  }
};

// Controlador para eliminar una tarea
const deleteTask = async (req, res) => {
  try {
    const { idTask } = req.params;

    if (!idTask) {
      return res.status(400).json({ message: "Falta el campo idTask." });
    }

    // Eliminar la tarea
    const deletedTask = await Tasks.findOneAndDelete({ idTask });

    if (!deletedTask) {
      return res.status(404).json({ message: "Tarea no encontrada." });
    }

    // Eliminar todas las subtareas asociadas a esta tarea
    await SubTasks.deleteMany({ idTask });

    res.json({
      message: "Tarea y sus subtareas eliminadas correctamente.",
      task: deletedTask,
    });
  } catch (error) {
    console.error("Error al eliminar la tarea:", error);
    res.status(500).json({
      message: "Error al eliminar la tarea.",
      error: error.message,
    });
  }
};

const updateSubTask = async (req, res) => {
  try {
    const { subtaskId, ...updatedFields } = req.body;
    if (!subtaskId) {
      return res.status(400).json({ message: "Falta el campo subtaskId." });
    }
    const updatedSubtask = await SubTasks.findOneAndUpdate(
      { idSubtask: subtaskId },
      { $set: updatedFields },
      { new: true }
    );
    if (!updatedSubtask) {
      return res.status(404).json({ message: "Subtarea no encontrada." });
    }
    res.json({
      message: "Subtarea actualizada correctamente.",
      subtask: updatedSubtask,
    });
  } catch (error) {
    console.error("Error al actualizar la subtarea:", error);
    res.status(500).json({
      message: "Error al actualizar la subtarea.",
      error: error.message,
    });
  }
};

const deleteSubtask = async (req, res) => {
  try {
    const { idSubtask } = req.params;
    if (!idSubtask) {
      return res.status(400).json({ message: "Falta el campo subtaskId." });
    }
    const deletedSubtask = await SubTasks.findOneAndDelete({
      idSubtask: idSubtask,
    });
    if (!deletedSubtask) {
      return res.status(404).json({ message: "Subtarea no encontrada." });
    }
    res.json({
      message: "Subtarea eliminada correctamente.",
      subtask: deletedSubtask,
    });
  } catch (error) {
    console.error("Error al eliminar la subtarea:", error);
    res.status(500).json({
      message: "Error al eliminar la subtarea.",
      error: error.message,
    });
  }
};

module.exports = {
  CreateEvent,
  getEvents,
  CreateCoOwner,
  CreateTaskForEvent,
  CreateSubtaskForEvent,
  updateTask,
  deleteTask,
  updateSubTask,
  deleteSubtask,
};
