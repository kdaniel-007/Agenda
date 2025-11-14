import {
  StyleSheet,
  View,
  TouchableOpacity,
  FlatList,
  Text,
  Button,
  Image,
  Switch,
  Modal,
  Pressable,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import {
  Logout,
  changePassword,
} from "../../../backend/firebaseFunction/authFunctions";
import { ThemeContext } from "../context/ThemeContext";
import ButtonGradient from "./components/ButtonGradient";
import {
  getUser,
  updateUserName,
  InvitationPerUser,
  Resolve,
  updateImage,
} from "../consumo API/user";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";

const SettingsScreen = () => {
  const [image, setImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleNoti, setModalVisibleNoti] = useState(false);
  const [userName, setUserName] = useState("");
  const { darkmode, toggleDarkmode } = useContext(ThemeContext);
  const [invitations, setInvitations] = useState([]);
  const textoModo = darkmode ? "Modo claro" : "Modo oscuro";
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getUser();
        setUserName(data.nameUser);
        if (data.image) {
          setImage(data.image);
        }
        const invi = await InvitationPerUser();
        setInvitations(invi);
      } catch (error) {
        console.error("Error al obtener usuario:", error);
      }
    };
    fetchUser();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1], // cuadrado perfecto
      quality: 1,
    });

    if (!result.canceled) {
      const pickedUri = result.assets[0].uri;

      // Convertimos a base64
      const manipulated = await ImageManipulator.manipulateAsync(
        pickedUri,
        [{ resize: { width: 300 } }],
        { compress: 1, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      setImage(`data:image/jpeg;base64,${manipulated.base64}`);

      // Enviar a servidor
      updateImage(`data:image/jpeg;base64,${manipulated.base64}`);
    }
  };
  const Styles = StyleSheet.create({
    container: {
      flex: 1,
      alignContent: "center",
      justifyContent: "center",
      marginTop: -60,
      backgroundColor: darkmode ? "#F2D6D6" : "#fff5f5ff",
    },
  });
  return (
    <View style={Styles.container}>
      <TouchableOpacity style={styles.wrapperPhoto} onPress={pickImage}>
        <Image
          source={image ? { uri: image } : require("../../../assets/user.png")}
          style={styles.profilePhoto}
        ></Image>
        <Ionicons
          name="camera"
          size={24}
          color="white"
          style={styles.iconPhoto}
        />
      </TouchableOpacity>
      <Text style={styles.user}>@{userName}</Text>
      <View style={styles.line} />
      <View style={styles.button_container}>
        <TouchableOpacity
          style={styles.buttons}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="create" size={24} color="#F78DA7" />
          <Text style={styles.buttonText}>Editar Perfil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttons} onPress={changePassword}>
          <Ionicons name="key" size={24} color="#F78DA7" />
          <Text style={styles.buttonText}>Cambiar contraseña</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttons} onPress={toggleDarkmode}>
          <Ionicons
            name={darkmode ? "sunny" : "moon"}
            size={24}
            color="black"
          />
          {/*name={darkMode ? "sunny" : "moon"}  */}
          <Text style={styles.buttonText}>{textoModo}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttons}
          onPress={async () => {
            const invi = await InvitationPerUser();
            setInvitations(invi); // actualizar el estado
            setModalVisibleNoti(true);
          }}
        >
          <Ionicons name="notifications" size={24} color="#F78DA7" />
          <Text style={styles.buttonText}>Notificacion</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttons} onPress={Logout}>
          <Ionicons name="log-out" size={24} color="#F78DA7" />
          <Text style={styles.buttonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
      {/* Modal Editar username*/}
      <Modal
        animationType="fade" // opciones: "slide", "fade", "none"
        transparent={true} // hace que se vea el fondo semi-transparente
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false); // en Android permite cerrar con botón "atrás"
        }}
      >
        <View style={styles.containerModal}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>
              Edición <Ionicons name="create" size={24} color="#34434D" />
            </Text>

            <TextInput
              placeholder="UserName"
              style={styles.inputText}
              onChangeText={(valor) => setUserName(valor)}
              value={userName}
            />
            <ButtonGradient
              text="Guardar"
              marginTop="20"
              width="200"
              icon="bookmark"
              onPress={async () => {
                await updateUserName(userName);
                setModalVisible(false);
              }}
            />
            <ButtonGradient
              text="Cerrar"
              marginTop="20"
              width="200"
              onPress={() => setModalVisible(false)}
              icon="close"
            />
          </View>
        </View>
      </Modal>

      {/* Modal Notificaciones*/}
      <Modal
        animationType="fade" // opciones: "slide", "fade", "none"
        transparent={true} // hace que se vea el fondo semi-transparente
        visible={modalVisibleNoti}
        onRequestClose={() => {
          setModalVisibleNoti(false); // en Android permite cerrar con botón "atrás"
        }}
      >
        <View style={styles.containerModal}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>
              Invitaciones a Proyectos{" "}
              <Ionicons name="folder-open" size={24} color="#34434D" />
            </Text>
            <FlatList
              data={Array.isArray(invitations) ? invitations : []}
              keyExtractor={(item) => item._id.toString()}
              contentContainerStyle={{ paddingBottom: 100 }}
              renderItem={({ item }) => (
                <View style={styles.itemContainer}>
                  <Text style={styles.itemTitle}>{item.titleOwner}</Text>
                  <View style={styles.buttonGroup}>
                    <ButtonGradient
                      text="Aceptar"
                      marginTop="20"
                      width="45%"
                      color1="#4CAF50"
                      color2="#2E7D32"
                      onPress={async () => {
                        await Resolve(item._id, item.idEvent, true);
                        const invi = await InvitationPerUser();
                        setInvitations(invi);
                      }}
                      icon="checkmark-circle"
                    />
                    <ButtonGradient
                      text="Denegar"
                      marginTop="20"
                      width="45%"
                      color1="#995d5bff"
                      color2="#C62828"
                      onPress={async() => {
                        await Resolve(item._id, item.idEvent, false) 
                        const invi = await InvitationPerUser();
                        setInvitations(invi);
                      }}
                      icon="close-circle"
                    />
                  </View>
                </View>
              )}
            />
            <ButtonGradient
              text="Cerrar"
              marginTop="20"
              width="200"
              onPress={() => setModalVisibleNoti(false)}
              icon="close"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignContent: "center",
    justifyContent: "center",
    marginTop: -60,
    backgroundColor: "#fff5f5ff",
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
  },
  wrapperPhoto: {
    position: "relative",
  },
  iconPhoto: {
    position: "absolute",
    bottom: 5,
    right: 120,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 8,
    borderRadius: 20,
  },
  user: {
    marginTop: 10,
    alignSelf: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  button_container: {
    flexDirection: "column",
    marginTop: 20,
    gap: 15,
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  line: {
    alignSelf: "center",
    marginTop: 20,
    borderColor: "gray",
    borderWidth: 1,
    width: "80%",
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 9,
    borderRadius: 15,
    width: "85%",
    marginTop: 5,
  },
  buttonText: {
    marginLeft: 8,
    fontSize: 16,
    color: "black",
  },
  containerModal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "#fff5f5ff",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonClose: {
    marginTop: 15,
    backgroundColor: "red",
    padding: 10,
    borderRadius: 10,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
  },
  modalText: {
    alignSelf: "flex-start",
    paddingStart: 5,
    fontSize: 20,
    color: "#34434D",
    fontWeight: "bold",
  },
  inputText: {
    padding: 10,
    paddingStart: 30,
    width: 200,
    height: 50,
    marginTop: 20,
    borderRadius: 30,
    fontSize: 15,
    backgroundColor: "#ffff",
  },
  itemContainer: {
    padding: 10,
    margin: 10,
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
  },
  itemTitle: {
    fontSize: 18,
    margin: 4,
    flexWrap: "wrap",
    fontWeight: "bold",
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
});
export default SettingsScreen;
