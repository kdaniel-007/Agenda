import React, { useEffect, useState, useMemo, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import dayjs from "dayjs";
import "dayjs/locale/es";
dayjs.locale("es");

import { ThemeContext } from "../context/ThemeContext";
import { getEventsForUser } from "../consumo API/calendario";
import { Ionicons } from "@expo/vector-icons";

function buildTaskItems(events) {
  const now = new Date();

  const getStatus = (start, end) => {
    const startDate = start ? new Date(start) : null;
    const endDate = end ? new Date(end) : startDate || null;

    if (!startDate || !endDate) return "otras";

    if (now >= startDate && now <= endDate) {
      return "en-proceso";
    }

    const diffMs = endDate - now;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays > 0 && diffDays <= 3) {
      return "proxima";
    }

    return "otras";
  };

  return events
    .flatMap((event) =>
      (event.tasks || []).flatMap((task) => {
        const start = task.startDate;
        const end = task.endDate || task.startDate;
        const status = getStatus(start, end);

        const taskItem = {
          id: `task-${task.idTask}`,
          type: "task",
          title: task.nameTask,
          description: task.description || "",
          startDate: start ? new Date(start) : null,
          endDate: end ? new Date(end) : null,
          priority: task.priority,
          assignee: task.Assignee || "",
          eventTitle: event.nameEvent,
          status,
        };

        const subtasks = (task.subtasks || []).map((sub) => {
          const sStart = sub.startDate;
          const sEnd = sub.endDate || sub.startDate;
          const sStatus = getStatus(sStart, sEnd);

          return {
            id: `subtask-${sub.idSubtask}`,
            type: "subtask",
            title: sub.nameSubtask,
            description: "",
            startDate: sStart ? new Date(sStart) : null,
            endDate: sEnd ? new Date(sEnd) : null,
            priority: task.priority,
            assignee: sub.Assignee || "",
            eventTitle: event.nameEvent,
            parentTaskTitle: task.nameTask,
            status: sStatus,
          };
        });

        return [taskItem, ...subtasks];
      })
    )
    .sort((a, b) => {
      const aEnd = a.endDate || a.startDate || new Date();
      const bEnd = b.endDate || b.startDate || new Date();
      return aEnd - bEnd;
    });
}

export function TasksScreen() {
  console.log("TasksScreen renderizando...");

  const { darkmode } = useContext(ThemeContext);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all"); 

  const colors = useMemo(
    () => ({
      background: darkmode ? "#F2D6D6" : "#fff5f5ff",
      card: darkmode ? "#f5e3e3" : "#ffffff",
      text: darkmode ? "#000" : "#222",
      subtext: darkmode ? "#333" : "#666",
      border: darkmode ? "#c9b4b4" : "#e0d4d4",
      main: "#F78DA7",
      mainDark: "#c4607a",
    }),
    [darkmode]
  );

  const loadTasks = async () => {
    try {
      setLoading(true);
      const events = await getEventsForUser();
      const items = buildTaskItems(events || []);
      setItems(items);
    } catch (err) {
      console.log("Error cargando tareas:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (filterType === "task" && item.type !== "task") return false;
        if (filterType === "subtask" && item.type !== "subtask") return false;

        if (filterStatus === "en-proceso" && item.status !== "en-proceso")
          return false;
        if (filterStatus === "proxima" && item.status !== "proxima")
          return false;

        const term = search.trim().toLowerCase();
        if (term.length > 0) {
          const hayTexto =
            item.title?.toLowerCase().includes(term) ||
            item.eventTitle?.toLowerCase().includes(term) ||
            item.assignee?.toLowerCase().includes(term) ||
            item.parentTaskTitle?.toLowerCase().includes(term);

          if (!hayTexto) return false;
        }

        return true;
      }),
    [items, filterType, filterStatus, search]
  );

  const renderChip = (label, value, current, setter) => {
    const active = current === value;
    return (
      <TouchableOpacity
        onPress={() => setter(value)}
        style={[
          styles.chip,
          {
            borderColor: colors.main,
            backgroundColor: active ? colors.main : "transparent",
          },
        ]}
      >
        <Text
          style={[
            styles.chipText,
            { color: active ? "#fff" : colors.text },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "alta":
        return "#e74c3c";
      case "media":
        return "#f1c40f";
      case "baja":
        return "#2ecc71";
      default:
        return colors.main;
    }
  };

  const getStatusLabel = (status) => {
    if (status === "en-proceso") return "En proceso";
    if (status === "proxima") return "Próxima a vencer";
    return "Planificada";
  };

  const renderItem = ({ item }) => {
    const priorityColor = getPriorityColor(item.priority);
    const statusLabel = getStatusLabel(item.status);

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.priorityBar,
            { backgroundColor: priorityColor },
          ]}
        />

        <View style={styles.cardContent}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleRow}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {item.title}
              </Text>
              <View
                style={[
                  styles.typeBadge,
                  {
                    backgroundColor:
                      item.type === "task" ? colors.main : "#9b59b6",
                  },
                ]}
              >
                <Text style={styles.typeBadgeText}>
                  {item.type === "task" ? "Tarea" : "Subtarea"}
                </Text>
              </View>
            </View>
          </View>

          {item.parentTaskTitle && (
            <Text style={[styles.cardSubtitle, { color: colors.subtext }]}>
              de: {item.parentTaskTitle}
            </Text>
          )}

          <Text style={[styles.cardSubtitle, { color: colors.subtext }]}>
            Evento: {item.eventTitle}
          </Text>

          {item.assignee ? (
            <Text style={[styles.cardSubtitle, { color: colors.subtext }]}>
              Asignado a:{" "}
              <Text style={{ fontWeight: "600" }}>{item.assignee}</Text>
            </Text>
          ) : null}

          <View style={styles.datesRow}>
            {item.startDate && (
              <Text style={[styles.cardDate, { color: colors.subtext }]}>
                Inicio: {dayjs(item.startDate).format("DD/MM/YYYY HH:mm")}
              </Text>
            )}
            {item.endDate && (
              <Text style={[styles.cardDate, { color: colors.subtext }]}>
                Fin: {dayjs(item.endDate).format("DD/MM/YYYY HH:mm")}
              </Text>
            )}
          </View>

          <View style={styles.footerRow}>
            <View style={styles.statusPill}>
              <Ionicons
                name={
                  item.status === "en-proceso"
                    ? "time-outline"
                    : item.status === "proxima"
                    ? "alert-circle-outline"
                    : "calendar-outline"
                }
                size={14}
                color={colors.mainDark}
              />
              <Text style={[styles.statusText, { color: colors.mainDark }]}>
                {statusLabel}
              </Text>
            </View>
            <View style={styles.priorityPill}>
              <Text style={styles.priorityPillText}>
                {item.priority ? item.priority.toUpperCase() : "N/A"}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Tareas
        </Text>
        <TouchableOpacity onPress={loadTasks} style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color={colors.main} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={18}
          color={colors.subtext}
          style={{ marginRight: 6 }}
        />
        <TextInput
          placeholder="Buscar por nombre, evento o responsable..."
          placeholderTextColor={colors.subtext}
          style={[styles.searchInput, { color: colors.text }]}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filtersBlock}>
        <Text style={[styles.filterLabel, { color: colors.subtext }]}>
          Tipo
        </Text>
        <View style={styles.chipsRow}>
          {renderChip("Todas", "all", filterType, setFilterType)}
          {renderChip("Tareas", "task", filterType, setFilterType)}
          {renderChip("Subtareas", "subtask", filterType, setFilterType)}
        </View>

        <Text
          style={[
            styles.filterLabel,
            { marginTop: 8, color: colors.subtext },
          ]}
        >
          Estado
        </Text>
        <View style={styles.chipsRow}>
          {renderChip("Todas", "all", filterStatus, setFilterStatus)}
          {renderChip(
            "En proceso",
            "en-proceso",
            filterStatus,
            setFilterStatus
          )}
          {renderChip(
            "Próximas a vencer",
            "proxima",
            filterStatus,
            setFilterStatus
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.main} />
          <Text style={{ marginTop: 8, color: colors.subtext }}>
            Cargando tareas...
          </Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.centerContent}>
          <Text style={{ color: colors.subtext, textAlign: "center" }}>
            No hay tareas que coincidan con los filtros actuales.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50, paddingHorizontal: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  refreshButton: {
    padding: 6,
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0d4d4",
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  filtersBlock: {
    marginBottom: 10,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  card: {
    flexDirection: "row",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  priorityBar: {
    width: 6,
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginRight: 6,
    flexShrink: 1,
  },
  typeBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  datesRow: {
    marginTop: 4,
  },
  cardDate: {
    fontSize: 11,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "#fdeaf0",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "#eee",
  },
  priorityPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
