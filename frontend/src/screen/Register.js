import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Button,
  TextInput,
  ScrollView,
} from "react-native";
import React, { useState, useContext, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import SVGComponent from "./components/SVGComponent";
import { Dimensions } from "react-native";
import ButtonGradient from "./components/ButtonGradient";
//import { useGoogleLogin } from "../../../backend/firebaseFunction/authFunctions";
import { registerUser } from "../../../backend/firebaseFunction/authFunctions";
const { width, height } = Dimensions.get("window");

const RegisterScreen = () => {
  const navigate = useNavigation();
  const [email, setEmail] = useState();
  const [pass, setPass] = useState();
  const [name, setName] = useState();
  //const { promptAsync } = useGoogleLogin();

  const back = () => {
    navigate.replace("Login");
  };
  return (
    <View style={styles.mainContainer}>
      <View style={styles.containerSVG}>
        <SVGComponent />
      </View>

      <View style={styles.container}>
        <Text style={styles.title}>Registrate</Text>
        <Text style={styles.subtitle}>
          Más que un calendario, tu asistente personal.
        </Text>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          width="100%"
        >
          <TextInput
            placeholder="Correo electrónico"
            style={styles.inputText}
            onChangeText={(email) => setEmail(email)}
            value={email}
          />
          <TextInput
            placeholder="Contraseña"
            style={styles.inputText}
            onChangeText={(pass) => setPass(pass)}
            value={pass}
          />
          <TextInput
            placeholder="Nombre de Usuario"
            style={styles.inputText}
            onChangeText={(name) => setName(name)}
            value={name}
          />
          <ButtonGradient
            text={"Registrarse"}
            width={"80%"}
            marginTop={"30"}
            icon="person-add"
            onPress={() => registerUser(email, pass, name)}
          />
          <View style={styles.division}>
            <View style={styles.line} />
            <Text style={styles.text}>o inicia con Google</Text>
            <View style={styles.line} />
          </View>
          <ButtonGradient
            text="Iniciar con Google"
            marginTop="5"
            width="80%"
            onPress={() => {}}
            icon="logo-google"
          />
          <TouchableOpacity onPress={back}>
            <Text style={styles.singUp}>Ya tienes cuenta? Inicia sesión</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    backgroundColor: "#f1f1f1",
    flex: 1,
  },
  container: {
    marginTop: -70,
    alignItems: "center",
    justifyContent: "center",
  },
  containerSVG: {
    height: height * 0.4,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    alignSelf: "flex-start",
    paddingStart: 5,
    fontSize: 50,
    color: "#34434D",
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 15,
    color: "gray",
    marginBottom: 10,
  },
  inputText: {
    padding: 10,
    paddingStart: 30,
    width: "80%",
    height: 50,
    marginTop: 20,
    borderRadius: 30,
    fontSize: 15,
    backgroundColor: "#ffff",
  },
  division: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    paddingHorizontal: 24,
  },
  line: {
    flex: 1,
    height: 1,
    borderRadius: 1,
    backgroundColor: "#696666ff",
  },
  text: {
    marginHorizontal: 12,
    fontSize: 13,
    color: "#9B9B9B",
    textTransform: "lowercase",
  },
  singUp: {
    marginTop: 20,
    fontSize: 14.5,
    fontWeight: "bold",
  },
});

export default RegisterScreen;
