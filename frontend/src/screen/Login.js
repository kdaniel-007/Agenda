import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Dimensions } from "react-native";
import ButtonGradient from "./components/ButtonGradient";
import React, { useState, useEffect } from "react";
import SVGComponent from "./components/SVGComponent";
import {
  login,
  forgetPasword,
} from "../../../backend/firebaseFunction/authFunctions";
//import { useGoogleLogin } from "../../../backend/firebaseFunction/authFunctions";
import Toast from "react-native-toast-message";

const { width, height } = Dimensions.get("window");

const LoginScreen = () => {
  const navigate = useNavigation();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  //const { promptAsync } = useGoogleLogin();

  return (
    <View style={styles.mainContainer}>
      <View style={styles.containerSVG}>
        <SVGComponent />
      </View>
      <View style={styles.container}>
        <Text style={styles.title}>Hola!</Text>
        <Text style={styles.subtitle}>Ingresa a tu cuenta</Text>
        <TextInput
          placeholder="ejemplo@gmail.com"
          style={styles.inputText}
          onChangeText={(email) => setEmail(email)}
          value={email}
        />
        <TextInput
          placeholder="Contraseña"
          style={styles.inputText}
          secureTextEntry={true}
          onChangeText={(pass) => setPass(pass)}
          value={pass}
        />
        <TouchableOpacity
          style={styles.password}
          onPress={() => forgetPasword(email)}
        >
          <Text style={styles.textPassword}>Olvidaste tu contraseña</Text>
        </TouchableOpacity>

        <ButtonGradient
          text="Iniciar sesión"
          onPress={() => login(email, pass)}
          width="80%"
          icon="log-in"
        />
        <ButtonGradient
          text="Inicia con Google"
          marginTop="10"
          width="80%"
          onPress={() => {}}
          icon="logo-google"
        />
        <TouchableOpacity
          onPress={() => {
            navigate.replace("Register");
          }}
        >
          <Text style={styles.singUp}>Registrate</Text>
        </TouchableOpacity>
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
  title: {
    alignSelf: "flex-start",
    paddingStart: 5,
    fontSize: 75,
    color: "#34434D",
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 18,
    color: "gray",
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
  password: {
    alignSelf: "flex-end",
    marginTop: 5,
    paddingEnd: 45,
  },
  textPassword: {
    fontSize: 13.5,
    fontStyle: "italic",
  },
  singUp: {
    marginTop: 5,
    fontSize: 14.5,
    fontWeight: "bold",
    marginTop: 70,
  },
});
export default LoginScreen;
