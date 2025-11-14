import axios from "axios";
import { Platform } from "react-native";
import { auth } from "../../../backend/firebaseFunction/config";

const BASE_URL =
  Platform.OS === "android"
    ? "http://192.168.0.7:5000"
    : "http://localhost:5000";

const API_URL = `${BASE_URL}/api/PersonalCalendar`;

//  EVENTOS 

const getEventsForUser = async () => {
  const uid = auth.currentUser.uid;
  const result = await axios.get(`${API_URL}/eventsForUser/${uid}`);
  return result.data;
};

// Crea un evento en Mongo
const createEventAPI = async ({
  idEvent,
  nameEvent,
  descriptionEvent,
  startDate,
  endDate,
  priority = "media",
  notification = false,
}) => {
  try {
    const ownerId = auth.currentUser?.uid;
    if (!ownerId) throw new Error("Usuario no logueado");

    const finalIdEvent = idEvent ?? Date.now();

    const body = {
      idEvent: finalIdEvent,
      nameEvent,
      descriptionEvent,
      startDate,
      endDate,
      priority: String(priority).toLowerCase(),
      notification,
      ownerId,
    };

    const res = await axios.post(`${API_URL}/Createevent`, body);
    return { ...res.data, idEvent: finalIdEvent };
  } catch (error) {
    console.error(
      "Error al crear evento:",
      error.response?.data || error.message
    );
    throw error;
  }
};

//  TAREAS 

const createTaskAPI = async ({
  idTask,
  idEvent,
  nameTask,
  description,
  startDate,
  endDate,
  assignee = "",
  priority = "media",
}) => {
  if (!idEvent) {
    throw new Error("idEvent es requerido para crear la tarea");
  }

  try {
    const finalIdTask = idTask ?? Date.now();

    const body = {
      idTask: finalIdTask,
      nameTask,
      description,
      startDate,
      endDate,
      Assignee: assignee,
      priority: String(priority).toLowerCase(), 
      idEvent,
    };

    const res = await axios.post(`${API_URL}/TaskForEvent`, body);
    return { ...res.data, idTask: finalIdTask };
  } catch (error) {
    console.error(
      "Error al crear tarea:",
      error.response?.data || error.message
    );
    throw error;
  }
};

const updateTask = async (updatedFields) => {
  const response = await axios.put(`${API_URL}/TaskForEvent`, {
    taskId: updatedFields.idTask,
    ...updatedFields,
  });
  return response.data;
};

const deleteTask = async (taskId) => {
  const response = await axios.delete(`${API_URL}/TaskForEvent/${taskId}`);
  return response.data;
};

//  SUBTAREAS 

const createSubtaskAPI = async ({
  idTask,
  nameSubtask,
  startDate,
  endDate,
  assignee = "",
}) => {
  try {
    const body = {
      idSubtask: Date.now(),
      nameSubtask,
      startDate,
      endDate,
      Assignee: assignee,
      idTask,
    };

    const res = await axios.post(`${API_URL}/SubtaskForEvent`, body);
    return res.data;
  } catch (error) {
    console.error(
      "Error al crear subtarea:",
      error.response?.data || error.message
    );
    throw error;
  }
};

const updateSubtask = async (updatedFields) => {
  const response = await axios.put(`${API_URL}/SubtaskForEvent`, {
    subtaskId: updatedFields.idSubtask,
    ...updatedFields,
  });
  return response.data;
};

const deleteSubtask = async (subtaskId) => {
  const response = await axios.delete(
    `${API_URL}/SubtaskForEvent/${subtaskId}`
  );
  return response.data;
};

// Crea un registro en InvitedProjects
const sendInvitationAPI = async ({
  uidFirebase,
  nameUserOwner,
  titleOwner,
  description,
  idEvent,
}) => {
  const body = {
    uidFirebase,
    nameUserOwner,
    titleOwner,
    state: false,
    description,
    idEvent,
  };

  const res = await axios.post(`${API_URL}/CreateInvitation`, body);
  return res.data;
};

export {
  getEventsForUser,
  createEventAPI,
  createTaskAPI,
  createSubtaskAPI,
  updateTask,
  deleteTask,
  updateSubtask,
  deleteSubtask,
  sendInvitationAPI, 
};
