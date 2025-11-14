import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import dayjs from "dayjs";
import {
  updateTask,
  deleteTask,
  updateSubtask,
  deleteSubtask,
} from "../../consumo API/calendario";
import {
  isSyncEnabled,
  updateEvent,
  deleteEvent,
} from "../../services/calendarServices";

export default function EventModal({
  visible,
  onClose,
  event,
  darkmode,
  owner,
  onUpdate,
}) {
  // Estados controlados
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("media");

  // Sincronizar estado cuando cambia el evento
  useEffect(() => {
    if (event && visible) {
      setTitle(event.title || "");
      setDescription(event.description || "");
      setAssignedTo(event.assignedToUser || "");
      setPriority(event.priority || "media");
    }
  }, [event, visible]);

  const handleClose = () => {
    onClose();
    // Limpiar estados
    setTitle("");
    setDescription("");
    setAssignedTo("");
    setPriority("media");
  };

  const handleUpdate = async () => {
    // Lógica para actualizar la tarea usando la API
    if (event.type === "task") {
      const updatedFields = {
        idTask: event.id.replace("task-", ""),
        nameTask: title,
        description: description,
        startDate: event.start,
        endDate: event.end,
        Assignee: assignedTo,
        priority: priority,
        idEvent: event.eventId,
      };

      const result = await updateTask(updatedFields);
      console.log("Tarea actualizada:", result);
    } else {
      const updatedFields = {
        idSubtask: event.id.replace("subtask-", ""),
        nameSubtask: title,
        startDate: event.start,
        endDate: event.end,
        Assignee: assignedTo,
        idTask: event.taskId,
      };
      const result = await updateSubtask(updatedFields);
      console.log("Subtarea actualizada:", result);
    }

    if (onUpdate) onUpdate();
    handleClose();
  };

  const handleDelete = async () => {
    try {
      if (event.type === "task") {
        const taskId = event.id.replace("task-", "");
        const result = await deleteTask(taskId); // función que llama tu API DELETE
        console.log("Tarea eliminada:", result);

        if (onUpdate) onUpdate(); // recargar eventos en Home
        handleClose();
        return;
      } else {
        const subtaskId = event.id.replace("subtask-", "");
        console.log("ID de subtarea a eliminar:", subtaskId);
        const result = await deleteSubtask(subtaskId);
        console.log("Subtarea eliminada:", result);
        if (onUpdate) onUpdate(); // recargar eventos en Home
        handleClose();
        return;
      }
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
      Alert.alert("Error", "No se pudo eliminar la tarea.");
    }
  };

  // Colores dinámicos
  const colors = {
    background: darkmode ? "#4d4d4dff" : "#fff",
    title: darkmode ? "#fff" : "#222",
    text: darkmode ? "#ccc" : "#555",
    badge: event?.color || "#4A90E2",
    button: darkmode ? "#71b1a6" : "#4A90E2",
  };

  // Renderizar solo si el modal es visible
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View
          style={[styles.container, { backgroundColor: colors.background }]}
        >
          <Text style={[styles.title, { color: colors.title }]}>
            {event.eventTitle}
          </Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            editable={owner}
            style={[
              styles.subtitle,
              {
                color: owner ? colors.text : colors.title,
                borderBottomWidth: owner ? 1 : 0,
                borderColor: colors.button,
              },
            ]}
          />

          <View style={[styles.badge, { backgroundColor: colors.badge }]}>
            <Text style={styles.badgeText}>
              {event.type === "task" ? "Tarea" : "Subtarea"}
            </Text>
          </View>

          {event.type === "task" && (
            <TextInput
              value={description}
              onChangeText={setDescription}
              editable={owner}
              multiline
              style={[
                styles.description,
                {
                  color: owner ? colors.text : colors.title,
                  borderWidth: owner ? 1 : 0,
                  borderColor: colors.button,
                  borderRadius: 8,
                  padding: owner ? 8 : 0,
                },
              ]}
            />
          )}

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Asignado aa:
            </Text>
            <TextInput
              value={assignedTo}
              onChangeText={setAssignedTo}
              editable={owner}
              style={[
                styles.info,
                {
                  color: owner ? colors.text : colors.title,
                  borderBottomWidth: owner ? 1 : 0,
                  borderColor: colors.button,
                  flex: 1,
                  textAlign: "right",
                },
              ]}
            />
          </View>

          {event?.type === "task" && (
            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.text }]}>
                Prioridad:
              </Text>
              <View
                style={{
                  flex: 1,
                  borderBottomWidth: owner ? 1 : 0,
                  borderColor: colors.button,
                  justifyContent: "center",
                  borderRadius: 8,
                  paddingHorizontal: 4,
                }}
              >
                <Picker
                  selectedValue={priority}
                  onValueChange={setPriority}
                  dropdownIconColor={colors.text}
                  style={{ color: owner ? colors.text : colors.title }}
                >
                  <Picker.Item label="Alta" value="alta" />
                  <Picker.Item label="Media" value="media" />
                  <Picker.Item label="Baja" value="baja" />
                </Picker>
              </View>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text }]}>Inicio:</Text>
            <Text style={[styles.info, { color: colors.title }]}>
              {dayjs(event.start).format("DD/MM/YYYY HH:mm")}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text }]}>Fin:</Text>
            <Text style={[styles.info, { color: colors.title }]}>
              {dayjs(event.end).format("DD/MM/YYYY HH:mm")}
            </Text>
          </View>

          {owner && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={handleUpdate}
                style={[styles.actionButton, { backgroundColor: "#0f84f1ff" }]}
              >
                <Text style={styles.actionText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                style={[styles.actionButton, { backgroundColor: "#E74C3C" }]}
              >
                <Text style={styles.actionText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            onPress={handleClose}
            style={[styles.closeButton, { backgroundColor: colors.button }]}
          >
            <Text style={styles.closeText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: { width: "100%", borderRadius: 20, padding: 20, elevation: 10 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  badge: {
    alignSelf: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 10,
  },
  badgeText: { color: "#fff", fontWeight: "600" },
  description: { fontSize: 16, marginBottom: 12, textAlign: "center" },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    alignItems: "center",
  },
  label: { fontWeight: "600" },
  info: { fontWeight: "400" },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  closeButton: {
    marginTop: 15,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
});
