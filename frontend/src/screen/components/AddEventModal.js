import React, { useState, useEffect, useContext } from "react";
import {createEvent} from "../../services/calendarServices"
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ScrollView,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import Toast from "react-native-toast-message";
import {
  createEventAPI,
  createTaskAPI,
  createSubtaskAPI,
  sendInvitationAPI, 
} from "../../consumo API/calendario";
import { Ionicons } from "@expo/vector-icons";
import { CalendarioContext } from "../../context/CalendarioContext";
import { getUserByEmail } from "../../consumo API/user"; 
import { auth } from "../../../../backend/firebaseFunction/config"; 

const AddEventModal = ({ visible, onClose, onSaved }) => {
  const { currentDate } = useContext(CalendarioContext);

  const [nameEvent, setNameEvent] = useState("");
  const [descriptionEvent, setDescriptionEvent] = useState("");
  const [priority, setPriority] = useState("media");

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(dayjs().add(1, "hour").toDate());

  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState("date");
  const [pickingField, setPickingField] = useState(null);

  const [saving, setSaving] = useState(false);

  // Responsables (correos a invitar)
  const [responsibleInput, setResponsibleInput] = useState("");
  const [responsibles, setResponsibles] = useState([]);

  // Tareas anidadas
  const [nestedTasks, setNestedTasks] = useState(false);
  const [tasks, setTasks] = useState([]);

  //  INIT 

  useEffect(() => {
    if (visible) {
      const base = currentDate || new Date();
      const start = new Date(base);
      const end = dayjs(start).add(1, "hour").toDate();

      setStartDate(start);
      setEndDate(end);
      setPriority("media");
      setResponsibles([]);
      setResponsibleInput("");
      setNestedTasks(false);
      setTasks([]);
      setNameEvent("");
      setDescriptionEvent("");
    }
  }, [visible, currentDate]);

  useEffect(() => {
    if (nestedTasks && tasks.length === 0) {
      addTask();
    }
    if (!nestedTasks) {
      setTasks([]);
    }
  }, [nestedTasks]);

  //  DATETIME PICKER 

  const openPicker = (field) => {
    setPickingField(field);
    setPickerMode("date");
    setShowPicker(true);
  };

  const handlePickerChange = (event, selectedDate) => {
    if (!event) return;

    if (event.type === "dismissed") {
      setShowPicker(false);
      setPickerMode("date");
      setPickingField(null);
      return;
    }

    const current = selectedDate || new Date();

    if (pickerMode === "date") {
      if (pickingField === "start") {
        const old = startDate;
        const merged = new Date(
          current.getFullYear(),
          current.getMonth(),
          current.getDate(),
          old.getHours(),
          old.getMinutes()
        );
        setStartDate(merged);
      } else if (pickingField === "end") {
        const old = endDate;
        const merged = new Date(
          current.getFullYear(),
          current.getMonth(),
          current.getDate(),
          old.getHours(),
          old.getMinutes()
        );
        setEndDate(merged);
      }

      setPickerMode("time");
      return;
    }

    if (pickerMode === "time") {
      if (pickingField === "start") {
        const base = startDate;
        const merged = new Date(
          base.getFullYear(),
          base.getMonth(),
          base.getDate(),
          current.getHours(),
          current.getMinutes()
        );
        setStartDate(merged);
        if (merged >= endDate) {
          setEndDate(dayjs(merged).add(1, "hour").toDate());
        }
      } else if (pickingField === "end") {
        const base = endDate;
        const merged = new Date(
          base.getFullYear(),
          base.getMonth(),
          base.getDate(),
          current.getHours(),
          current.getMinutes()
        );
        setEndDate(merged);
      }

      setShowPicker(false);
      setPickerMode("date");
      setPickingField(null);
    }
  };

  //  RESPONSABLES 

  const handleAddResponsible = () => {
    const value = responsibleInput.trim();
    if (!value) return;
    if (!responsibles.includes(value)) {
      setResponsibles((prev) => [...prev, value]);
    }
    setResponsibleInput("");
  };

  const removeResponsible = (value) => {
    setResponsibles((prev) => prev.filter((r) => r !== value));
  };

  //  TAREAS / SUBTAREAS 

  const addTask = () => {
    setTasks((prev) => [
      ...prev,
      {
        idLocal: `${Date.now()}-${Math.random()}`,
        nameTask: "",
        description: "",
        assignee: "",
        priority: "media",
        subtasks: [],
      },
    ]);
  };

  const updateTaskField = (idLocal, field, value) => {
    setTasks((prev) =>
      prev.map((t) => (t.idLocal === idLocal ? { ...t, [field]: value } : t))
    );
  };

  const addSubtask = (taskIdLocal) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.idLocal === taskIdLocal
          ? {
              ...t,
              subtasks: [
                ...t.subtasks,
                {
                  idLocal: `${Date.now()}-${Math.random()}`,
                  nameSubtask: "",
                  assignee: "",
                },
              ],
            }
          : t
      )
    );
  };

  const updateSubtaskField = (taskIdLocal, subIdLocal, field, value) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.idLocal === taskIdLocal
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.idLocal === subIdLocal ? { ...s, [field]: value } : s
              ),
            }
          : t
      )
    );
  };

  const removeTask = (idLocal) => {
    setTasks((prev) => prev.filter((t) => t.idLocal !== idLocal));
  };

  const removeSubtask = (taskIdLocal, subIdLocal) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.idLocal === taskIdLocal
          ? {
              ...t,
              subtasks: t.subtasks.filter((s) => s.idLocal !== subIdLocal),
            }
          : t
      )
    );
  };

  //GUARDAR

  const handleSave = async () => {
    if (!nameEvent.trim()) {
      Toast.show({
        type: "error",
        text1: "Falta título",
        text2: "Ingresa un nombre para el evento",
        visibilityTime: 3000,
      });
      return;
    }

    if (endDate <= startDate) {
      Toast.show({
        type: "error",
        text1: "Rango de tiempo inválido",
        text2: "La hora de fin debe ser mayor que la de inicio",
        visibilityTime: 3000,
      });
      return;
    }

    try {
      setSaving(true);

      const startISO = dayjs(startDate).toISOString();
      const endISO = dayjs(endDate).toISOString();

      // generamos idEvent y lo usamos para todo
      const newIdEvent = Date.now();

      // EVENTO
      await createEventAPI({
        idEvent: newIdEvent,
        nameEvent: nameEvent.trim(),
        descriptionEvent: descriptionEvent.trim(),
        startDate: startISO,
        endDate: endISO,
        priority,
        notification: false,
      });
      const response2= await createEvent(nameEvent.trim(),startISO, endISO)
      console.log(response2)
      //TAREAS y SUBTAREAS
      if (nestedTasks && tasks.length > 0) {
        for (const t of tasks) {
          const idTask = Date.now() + Math.floor(Math.random() * 1000);

          await createTaskAPI({
            idTask,
            idEvent: newIdEvent,
            nameTask: t.nameTask || "Tarea sin título",
            description: t.description || "",
            startDate: startISO,
            endDate: endISO,
            assignee: t.assignee || "",
            priority: t.priority || "media",
          });
          const response1 = await createEvent(t.nameTask,startISO, endISO)
          console.log(response1)
          for (const s of t.subtasks) {
            await createSubtaskAPI({
              idTask,
              nameSubtask: s.nameSubtask || "Subtarea",
              startDate: startISO,
              endDate: endISO,
              assignee: s.assignee || "",
            });
            const response = await createEvent(s.nameSubtask,startISO, endISO)
            console.log(response)
          }
        }
      }

      //INVITACIONES por correo (Responsables)
      try {
        const owner = auth.currentUser;
        const ownerNameOrEmail =
          owner?.email || owner?.displayName || "Usuario";

        for (const email of responsibles) {
          try {
            const invitedUser = await getUserByEmail(email);
            if (!invitedUser || !invitedUser.uidFirebase) {
              console.log("No se encontró usuario para", email);
              continue;
            }

            await sendInvitationAPI({
              uidFirebase: invitedUser.uidFirebase,
              nameUserOwner: ownerNameOrEmail,
              titleOwner: nameEvent.trim(),
              description: descriptionEvent.trim(),
              idEvent: newIdEvent,
            });
          } catch (e) {
            console.log(
              "Error enviando invitación a",
              email,
              e.response?.data || e.message
            );
          }
        }
      } catch (e) {
        console.log("Error general al procesar invitaciones:", e.message);
      }

      Toast.show({
        type: "success",
        text1: "Evento creado",
        visibilityTime: 3000,
      });

      onSaved?.();
      onClose();
    } catch (err) {
      console.log("Error al crear evento:", err.response?.data || err.message);
      Toast.show({
        type: "error",
        text1: "Error al crear evento",
        text2: "Revisa tu conexión e intenta de nuevo",
        visibilityTime: 3000,
      });
    } finally {
      setSaving(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.title}>Crear nuevo evento</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Nombre del evento</Text>
            <TextInput
              placeholder="Reunión / Entrega / Visita técnica"
              style={styles.input}
              value={nameEvent}
              onChangeText={setNameEvent}
            />

            {/* Rango de tiempo */}
            <Text style={[styles.label, { marginTop: 14 }]}>
              Rango de tiempo
            </Text>

            <TouchableOpacity
              style={styles.timeRow}
              onPress={() => openPicker("start")}
            >
              <View style={styles.timeIcon}>
                <Ionicons name="calendar-outline" size={18} color="#000" />
              </View>
              <Text style={styles.timeText}>
                Inicio: {dayjs(startDate).format("DD/MM/YYYY, h:mm a")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.timeRow}
              onPress={() => openPicker("end")}
            >
              <View style={styles.timeIcon}>
                <Ionicons name="calendar-outline" size={18} color="#000" />
              </View>
              <Text style={styles.timeText}>
                Fin: {dayjs(endDate).format("DD/MM/YYYY, h:mm a")}
              </Text>
            </TouchableOpacity>

            {showPicker && (
              <DateTimePicker
                value={pickingField === "end" ? endDate : startDate}
                mode={pickerMode}
                is24Hour={false}
                display="default"
                onChange={handlePickerChange}
              />
            )}

            {/* Prioridad del evento */}
            <Text style={[styles.label, { marginTop: 14 }]}>Prioridad</Text>
            <View style={styles.priorityRow}>
              {["alta", "media", "baja"].map((p) => {
                const active = priority === p;
                const colors =
                  p === "alta"
                    ? { border: "#F44336", bg: "#FDE4E4" }
                    : p === "media"
                    ? { border: "#FFC107", bg: "#FFF5D9" }
                    : { border: "#2196F3", bg: "#E4F5FF" };
                return (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.priorityChip,
                      active && {
                        borderColor: colors.border,
                        backgroundColor: colors.bg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        active && { fontWeight: "700" },
                      ]}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Responsables */}
            <Text style={[styles.label, { marginTop: 14 }]}>Responsables</Text>
            <View style={styles.respRow}>
              <TextInput
                placeholder="Añadir por correo o nombre..."
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={responsibleInput}
                onChangeText={setResponsibleInput}
              />
              <TouchableOpacity
                style={styles.addRespButton}
                onPress={handleAddResponsible}
              >
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.respChipsContainer}>
              {responsibles.map((r) => (
                <View key={r} style={styles.respChip}>
                  <Text style={styles.respChipText}>@{r}</Text>
                  <TouchableOpacity onPress={() => removeResponsible(r)}>
                    <Ionicons name="close" size={16} color="#333" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Tareas anidadas */}
            <View style={styles.nestedRow}>
              <Text style={styles.label}>¿Tareas anidadas?</Text>
              <Switch
                value={nestedTasks}
                onValueChange={setNestedTasks}
                thumbColor="#fff"
                trackColor={{ false: "#ccc", true: "#8E44AD" }}
              />
            </View>

            {nestedTasks && (
              <>
                <TouchableOpacity
                  onPress={addTask}
                  style={styles.addTaskButton}
                >
                  <Text style={styles.addTaskButtonText}>
                    + Añadir nueva tarea
                  </Text>
                </TouchableOpacity>

                {tasks.map((t, index) => (
                  <View key={t.idLocal} style={styles.taskCard}>
                    <View style={styles.taskHeaderRow}>
                      <Text style={styles.taskTitle}>Tarea {index + 1}</Text>
                      <TouchableOpacity onPress={() => removeTask(t.idLocal)}>
                        <Ionicons name="trash" size={18} color="#E74C3C" />
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      placeholder="Nombre de la tarea"
                      style={styles.taskInput}
                      value={t.nameTask}
                      onChangeText={(val) =>
                        updateTaskField(t.idLocal, "nameTask", val)
                      }
                    />

                    <TextInput
                      placeholder="Descripción de la tarea"
                      style={[styles.taskInput, { height: 60 }]}
                      multiline
                      value={t.description}
                      onChangeText={(val) =>
                        updateTaskField(t.idLocal, "description", val)
                      }
                    />

                    <TextInput
                      placeholder="Responsable de la tarea"
                      style={styles.taskInput}
                      value={t.assignee}
                      onChangeText={(val) =>
                        updateTaskField(t.idLocal, "assignee", val)
                      }
                    />

                    <Text style={[styles.label, { marginTop: 6 }]}>
                      Prioridad de la tarea
                    </Text>
                    <View style={styles.taskPriorityRow}>
                      {["alta", "media", "baja"].map((p) => (
                        <TouchableOpacity
                          key={p}
                          onPress={() =>
                            updateTaskField(t.idLocal, "priority", p)
                          }
                          style={[
                            styles.taskPriorityChip,
                            t.priority === p && { backgroundColor: "#EEE" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.taskPriorityText,
                              t.priority === p && { fontWeight: "700" },
                            ]}
                          >
                            {p}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={[styles.label, { marginTop: 8 }]}>
                      Subtareas
                    </Text>

                    {t.subtasks.map((s) => (
                      <View key={s.idLocal} style={styles.subtaskRow}>
                        <View style={{ flex: 1 }}>
                          <TextInput
                            placeholder="Nombre subtarea"
                            style={styles.taskInput}
                            value={s.nameSubtask}
                            onChangeText={(val) =>
                              updateSubtaskField(
                                t.idLocal,
                                s.idLocal,
                                "nameSubtask",
                                val
                              )
                            }
                          />
                          <TextInput
                            placeholder="Responsable subtarea"
                            style={styles.taskInput}
                            value={s.assignee}
                            onChangeText={(val) =>
                              updateSubtaskField(
                                t.idLocal,
                                s.idLocal,
                                "assignee",
                                val
                              )
                            }
                          />
                        </View>
                        <TouchableOpacity
                          onPress={() => removeSubtask(t.idLocal, s.idLocal)}
                          style={{ marginLeft: 8, marginTop: 8 }}
                        >
                          <Ionicons name="trash" size={18} color="#E74C3C" />
                        </TouchableOpacity>
                      </View>
                    ))}

                    <TouchableOpacity
                      onPress={() => addSubtask(t.idLocal)}
                      style={styles.addSubtaskButton}
                    >
                      <Text style={styles.addSubtaskButtonText}>
                        + Añadir subtarea
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}

            <Text style={[styles.label, { marginTop: 10 }]}>Descripción</Text>
            <TextInput
              placeholder="Notas adicionales..."
              style={[styles.input, { height: 80 }]}
              multiline
              value={descriptionEvent}
              onChangeText={setDescriptionEvent}
            />

            <View style={styles.buttonsRow}>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.btn, styles.btnCancel]}
                disabled={saving}
              >
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSave}
                style={[styles.btn, styles.btnSave]}
                disabled={saving}
              >
                <Text style={styles.btnSaveText}>
                  {saving ? "Guardando..." : "Guardar evento"}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 22,
    maxHeight: "92%",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: "bold" },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 6,
  },
  timeIcon: { marginRight: 8 },
  timeText: { fontSize: 13 },
  priorityRow: { flexDirection: "row", marginTop: 4 },
  priorityChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 8,
  },
  priorityText: { fontSize: 13, textTransform: "lowercase" },
  respRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  addRespButton: {
    marginLeft: 8,
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F78DA7",
  },
  respChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
    gap: 6,
  },
  respChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#E4F0FF",
    gap: 4,
  },
  respChipText: { fontSize: 13 },
  nestedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  addTaskButton: {
    marginTop: 10,
    borderRadius: 20,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: "#F78DA7",
  },
  addTaskButtonText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  taskCard: {
    marginTop: 10,
    borderRadius: 16,
    padding: 10,
    backgroundColor: "#F9F9F9",
    borderWidth: 1,
    borderColor: "#eee",
  },
  taskHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  taskTitle: { fontWeight: "700", fontSize: 14 },
  taskInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
    marginBottom: 6,
    backgroundColor: "#fff",
  },
  taskPriorityRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  taskPriorityChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 6,
  },
  taskPriorityText: { fontSize: 12 },
  subtaskRow: {
    flexDirection: "row",
    marginTop: 6,
  },
  addSubtaskButton: {
    marginTop: 4,
    borderRadius: 16,
    paddingVertical: 6,
    alignItems: "center",
    backgroundColor: "#EEE",
  },
  addSubtaskButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  btn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  btnCancel: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: 8,
    backgroundColor: "#fff",
  },
  btnSave: {
    marginLeft: 8,
    backgroundColor: "#F78DA7",
  },
  btnCancelText: { color: "#333", fontWeight: "600" },
  btnSaveText: { color: "#fff", fontWeight: "700" },
});

export default AddEventModal;
