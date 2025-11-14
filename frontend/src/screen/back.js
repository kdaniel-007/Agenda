//Estados para controlar la visibilidad de los modales
const [pickerVisible, setPickerVisible] = useState(false); // Modal del selector de mes y año

//flag para indicar que el picker esta en proceso de cerrarse, para evitar que interactuen con el picker cuando se cierra el modal
const [pickerClosing, setPickerClosing] = useState(false);
const changeMode = (newMode) => {
  setTimeout(() => {
    setMode(newMode);
  }, 1500); // 3000 ms = 3 segundos
};

//labels y navegacion
<View style={styles.modeContainer}>
  {["day", "week", "month"].map((m) => {
    const isActive = mode === m;
    const bgColor = isActive ? mainColor : buttonPress;

    const textCol = isActive ? "#fff" : textColor;

    return (
      <TouchableOpacity
        key={m}
        style={[
          styles.modeButton,
          { backgroundColor: bgColor }, //dinámico aquí
        ]}
        onPress={() => changeMode(m)}
      >
        <Text style={[styles.modeText, { color: textCol }]}>
          {m.charAt(0).toUpperCase() + m.slice(1)}
        </Text>
      </TouchableOpacity>
    );
  })}
</View>;
{
  ["day", "week"].includes(mode) && (
    <View style={{ alignItems: "center", marginBottom: 10 }}>
      <Button
        title="Navegación rápida"
        color={mainColor}
        onPress={() => {
          alet("Usa las flechas ◀ ▶ para navegar entre días o semanas.");
        }}
      />
    </View>
  );
}
const goToMonthYear = () => {
  setCurrentDate(new Date(pickerYear, pickerMonth, 1));
  setPickerClosing(true);
  setTimeout(() => {
    setPickerVisible(false);
    setPickerClosing(false);
  }, 200);
};

const years = useMemo(() => {
  const currentYear = dayjs().year();
  return Array.from({ length: 21 }, (_, i) => currentYear - 10 + i);
}, []);

//este modal va debajo de calendario
<Modal visible={pickerVisible} animationType="slide" transparent>
  <View style={styles.modalOverlay}>
    <View
      style={[
        styles.modalContainer,
        { backgroundColor: inputBg, alignSelf: "center" },
      ]}
    >
      <Text style={[styles.modalTitle, { color: textColor }]}>
        Selecciona mes y año
      </Text>
      <Picker
        selectedValue={pickerMonth}
        enabled={!pickerClosing}
        onValueChange={setPickerMonth}
        style={{ width: 150, color: textColor }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <Picker.Item
            key={i}
            label={dayjs().month(i).format("MMMM")}
            value={i}
          />
        ))}
      </Picker>
      <Picker
        selectedValue={pickerYear}
        enabled={!pickerClosing}
        onValueChange={setPickerYear}
        style={{ width: 120, color: textColor }}
      >
        {years.map((y) => (
          <Picker.Item key={y} label={y.toString()} value={y} />
        ))}
      </Picker>
      <View style={styles.modalButtons}>
        <View style={{ flex: 1, marginRight: 5 }}>
          <Button
            title="Ir"
            disabled={pickerClosing}
            onPress={goToMonthYear}
            color={mainColor}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 5 }}>
          <Button
            title="Cancelar"
            disabled={pickerClosing}
            onPress={() => setPickerVisible(false)}
            color={darkmode ? "#888" : "gray"}
          />
        </View>
      </View>
    </View>
  </View>
</Modal>;
