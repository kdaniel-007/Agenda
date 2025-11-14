// frontend/src/screen/Home.js
import React, {
  useState,
  useMemo,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { StyleSheet, View, TouchableOpacity, Text, Alert } from "react-native";
import { Calendar } from "react-native-big-calendar";
import dayjs from "dayjs";
import "dayjs/locale/es";

import { ThemeContext } from "../context/ThemeContext";
import { CalendarioContext } from "../context/CalendarioContext";
import { auth } from "../../../backend/firebaseFunction/config";
import { getEventsForUser } from "../consumo API/calendario";
import MiniCalendarModal from "./components/miniCalendarioModal";
import EventModal from "./components/ViewTaskofCalendar";
import {
  requestCalendarPermission,
  isSyncEnabled,
} from "../services/calendarServices";

//agregue esto autor kevin
import { Ionicons } from "@expo/vector-icons";        
import AddEventModal from "./components/AddEventModal"; 

dayjs.locale("es");

export default function Home() {
  const { darkmode } = useContext(ThemeContext);
  const { currentDate, setCurrentDate } = useContext(CalendarioContext);

  const colors = useMemo(
    () => ({
      background: darkmode ? "#F2D6D6" : "#fff5f5ff",
      text: darkmode ? "#000000ff" : "#222",
      main: "#F78DA7", 
      buttonPress: darkmode ? "#b9e7e0ff" : "#8eafd4ff",
    }),
    [darkmode]
  );

  const [mode, setMode] = useState("month");
  const [events, setEvents] = useState([]);
  const [userId, setUserId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [owner, setOwner] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [showAddEventModal, setShowAddEventModal] = useState(false); // 👈 NUEVO

  useEffect(() => {
    if (auth.currentUser) {
      setUserId(auth.currentUser.uid);
    }
  }, []);

  useEffect(() => {
    const checkPermissionAndSync = async () => {
      const syncEnabled = await isSyncEnabled();
      if (!syncEnabled) {
        await requestCalendarPermission();
      }
    };
    checkPermissionAndSync();
  }, []);

  const loadEvents = useCallback(async () => {
    try {
      const data = await getEventsForUser();
      const formattedEvents = data
        .map((event) =>
          (event.tasks || []).flatMap((task) => {
            const taskItem = {
              id: `task-${task.idTask}`,
              title: `${task.nameTask}`,
              start: new Date(task.startDate),
              end: new Date(task.endDate || task.startDate),
              color:
                task.priority === "alta"
                  ? "#e74c3c"
                  : task.priority === "media"
                  ? "#f1c40f"
                  : "#2ecc71",
              type: "task",
              priority: task.priority,
              description: task.description,
              ownerId: event.ownerId,
              eventTitle: event.nameEvent,
              assignedToUser: task.Assignee,
              eventId: event.idEvent,
            };

            const subtaskItems = (task.subtasks || []).map((sub) => ({
              id: `subtask-${sub.idSubtask}`,
              title: `${sub.nameSubtask}`,
              start: new Date(sub.startDate),
              end: new Date(sub.endDate || sub.startDate),
              color: "#9b59b6",
              type: "subtask",
              ownerId: event.ownerId,
              eventTitle: event.nameEvent,
              assignedToUser: sub.Assignee,
              taskId: sub.idTask,
            }));

            return [taskItem, ...subtaskItems];
          })
        )
        .flat();

      setEvents(formattedEvents);
    } catch (error) {
      console.error("Error cargando tareas:", error);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const goToday = useCallback(() => setCurrentDate(new Date()), []);
  const prev = useCallback(
    () => setCurrentDate(dayjs(currentDate).subtract(1, mode).toDate()),
    [currentDate, mode]
  );
  const next = useCallback(
    () => setCurrentDate(dayjs(currentDate).add(1, mode).toDate()),
    [currentDate, mode]
  );

  const monthLabel = useMemo(
    () => dayjs(currentDate).format("MMMM YYYY"),
    [currentDate]
  );

  const handlePressCell = useCallback((date) => {
    Alert.alert("Celda pulsada", dayjs(date).format("DD/MM/YYYY HH:mm"));
  }, []);

  const handlePressEvent = useCallback(
    (event) => {
      if (!event) return;
      if (userId === event.ownerId) {
        setSelectedEvent(event);
        setModalVisible(true);
        setOwner(true);
      } else {
        setSelectedEvent(event);
        setModalVisible(true);
        setOwner(false);
      }
    },
    [userId]
  );

  const calendarTheme = useMemo(
    () => ({
      palette: {
        primary: {
          main: colors.main,
          contrastText: "#FFFFFF",
        },
        gray: {
          100: darkmode ? "#1C1F23" : "#E5E7EB",
          200: darkmode ? "#2A2E34" : "#D1D5DB",
          300: darkmode ? "#374151" : "#9CA3AF",
          500: darkmode ? "#1C1F23" : "#6B7280",
          800: darkmode ? "#1C1F23" : "#374151",
        },
      },
    }),
    [darkmode, colors.main]
  );

  const modeButtons = [
    { key: "day", label: "Día" },
    { key: "week", label: "Semana" },
    { key: "month", label: "Mes" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Encabezado */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={prev}>
          <Text style={[styles.navText, { color: colors.text }]}>◀</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.header, { color: colors.text }]}>
            {monthLabel}
          </Text>
          <TouchableOpacity
            onPress={goToday}
            style={[styles.todayButton, { backgroundColor: colors.main }]}
          >
            <Text style={styles.todayButtonText}>Hoy</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={next}>
          <Text style={[styles.navText, { color: colors.text }]}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Botones de modo */}
      <View style={styles.modeContainer}>
        {modeButtons.map((btn) => (
          <TouchableOpacity
            key={btn.key}
            onPress={() => setMode(btn.key)}
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === btn.key ? colors.main : "transparent",
                borderColor: colors.main,
              },
            ]}
          >
            <Text
              style={[
                styles.modeText,
                {
                  color: mode === btn.key ? "#fff" : colors.text,
                },
              ]}
            >
              {btn.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Botón de navegación rápida */}
      <View style={styles.quickNavContainer}>
        <TouchableOpacity
          style={[styles.quickNavButton, { backgroundColor: colors.main }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.quickNavText}>Navegación rápida 📅</Text>
        </TouchableOpacity>
      </View>

      {/* Calendario principal */}
      <Calendar
        events={events}
        height={600}
        mode={mode}
        date={currentDate}
        onPressCell={handlePressCell}
        onPressEvent={handlePressEvent}
        onSwipeEnd={(date) => setCurrentDate(date)}
        locale="es"
        ampm
        theme={calendarTheme}
        eventCellStyle={(event) => ({
          backgroundColor: event.color || colors.main,
          borderRadius: 8,
          marginHorizontal: 2,
          elevation: 2,
        })}
      />

      {/* Botón flotante para crear evento */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.main }]}
        onPress={() => setShowAddEventModal(true)}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      {/* Mini calendario */}
      <MiniCalendarModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        darkmode={darkmode}
        colors={colors}
      />

      {/* Modal de ver/editar tareas */}
      <EventModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        event={selectedEvent}
        darkmode={darkmode}
        owner={owner}
        onUpdate={loadEvents}
      />

      {/* Modal de crear evento + tareas */}
      <AddEventModal
        visible={showAddEventModal}
        onClose={() => setShowAddEventModal(false)}
        onSaved={loadEvents}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50, marginBottom: 80 },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  headerCenter: { flexDirection: "row", alignItems: "center" },
  header: { fontSize: 24, fontWeight: "bold", textTransform: "capitalize" },
  navText: { fontSize: 20 },
  todayButton: { marginLeft: 10, padding: 6, borderRadius: 6 },
  todayButtonText: { color: "#fff", fontWeight: "bold" },
  modeContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10,
  },
  modeButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 5,
  },
  modeText: { fontWeight: "600" },
  quickNavContainer: { alignItems: "center", marginBottom: 10 },
  quickNavButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  quickNavText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 40,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
