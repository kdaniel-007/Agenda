import React, { useContext } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import DateTimePicker, { useDefaultStyles } from "react-native-ui-datepicker";
import { CalendarioContext } from "../../context/CalendarioContext";

export default function MiniCalendarModal({
  visible,
  onClose,
  darkmode,
  colors,
}) {
  const { currentDate, setCurrentDate } = useContext(CalendarioContext);
  const defaultStyles = useDefaultStyles();

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View
          style={[
            styles.pickerContainer,
            { backgroundColor: darkmode ? "#F2D6D6" : "#fff" },
          ]}
        >
          <Text
            style={[styles.pickerTitle, { color: darkmode ? "#fff" : "#000" }]}
          >
            Navegación rápida
          </Text>

          <DateTimePicker
            mode="single"
            date={currentDate}
            onChange={({ date }) => {
              if (date) {
                setCurrentDate(date);
                onClose();
              }
            }}
            showOutsideDays
            monthsFormat="short"
            locale="es"
            styles={{
              ...defaultStyles,
              today: {
                borderColor: "#b5c5c2ff",
                borderWidth: 1,
                borderRadius: 8,
              },
              selected: { backgroundColor: "#b5c5c2ff", borderRadius: 8 },
              selected_label: { color: "#fff", fontWeight: "bold" },
              weekday_label: { color: "#000" },
            }}
          />

          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: colors.main }]}
          >
            <Text style={styles.closeButtonText}>Cerrar</Text>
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
  },
  pickerContainer: {
    width: "90%",
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },
  pickerTitle: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  closeButton: { marginTop: 10, borderRadius: 10, paddingVertical: 8 },
  closeButtonText: { textAlign: "center", color: "#fff", fontWeight: "bold" },
});
