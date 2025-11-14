// services/calendarService.js
import * as Calendar from "expo-calendar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform, Alert } from "react-native";

/**
 * Solicita permiso al usuario para acceder al calendario
 * return true si se concedió, false si no
 */
export const requestCalendarPermission = async () => {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status === "granted") {
    setSyncEnabled(true);
    return true;
  }
  Alert.alert(
    "Permiso denegado",
    "No se podrá sincronizar con el calendario de google."
  );
  return false;
};

/**
 * Activar o desactivar sincronización
 * param boolean value
 */
export const setSyncEnabled = async (value) => {
  await AsyncStorage.setItem("syncWithCalendar", JSON.stringify(value));
};

/**
 * Verificar si la sincronización está activada en AsyncStorage
 * return boolean true si está activada, false si no
 */
export const isSyncEnabled = async () => {
  const value = await AsyncStorage.getItem("syncWithCalendar");
  return value ? JSON.parse(value) : false;
};

/**
 * Obtiene el calendario principal de Google o crea uno nuevo
 * return calendarId
 */
export const getOrCreateCalendar = async () => {
  // Revisar si ya tenemos un calendarId guardado
  let calendarId = await AsyncStorage.getItem("calendarId");
  if (calendarId) return calendarId;

  const calendars = await Calendar.getCalendarsAsync();
  const googleCalendar =
    calendars.find(
      (cal) =>
        cal.allowsModifications &&
        cal.source?.name?.toLowerCase().includes("google")
    ) || calendars.find((cal) => cal.accessLevel === "owner");

  if (googleCalendar) {
    calendarId = googleCalendar.id;
  } else {
    // Si no hay calendario, crear uno nuevo
    const defaultSource =
      Platform.OS === "ios"
        ? await Calendar.getDefaultCalendarAsync()
        : { isLocalAccount: false, name: "Expo Calendar" };

    calendarId = await Calendar.createCalendarAsync({
      title: "Eventos de mi App",
      color: "#00AAFF",
      entityType: Calendar.EntityTypes.EVENT,
      sourceId: defaultSource.id,
      source: defaultSource,
      name: "Mi App",
      ownerAccount: "personal",
      accessLevel: Calendar.CalendarAccessLevel.OWNER,
    });
  }

  // Guardar calendarId para usarlo luego
  await AsyncStorage.setItem("calendarId", calendarId);
  return calendarId;
};

/**
 * Crear un evento en el calendario
 * param {string} title - Título del evento
 * param {Date} startDate - Fecha y hora de inicio
 * param {Date} endDate - Fecha y hora de fin
 * returns {Promise<string>} eventId
 */
export const createEvent = async (title, startDate, endDate) => {
  const calendarId = await getOrCreateCalendar();
  const eventId = await Calendar.createEventAsync(calendarId, {
    title,
    startDate,
    endDate,
    timeZone: "America/El_Salvador",
    alarms: [{ relativeOffset: -15 }], // alarma 15 min antes
  });
  return eventId;
};

/**
 * Actualizar un evento existente
 * param {string} eventId - ID del evento a actualizar
 * param {object} updates - Campos a actualizar (title, startDate, endDate, etc.)
 */
export const updateEvent = async (eventId, updates) => {
  await Calendar.updateEventAsync(eventId, {
    ...updates,
    timeZone: updates.timeZone || "America/El_Salvador",
    alarms: updates.alarms || [{ relativeOffset: -15 }],
  });
};

/**
 * Eliminar un evento del calendario
 * param {string} eventId - ID del evento a eliminar
 */
export const deleteEvent = async (eventId) => {
  await Calendar.deleteEventAsync(eventId);
};
