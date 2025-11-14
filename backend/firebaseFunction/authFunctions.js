import { auth, db } from "./config";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import * as React from "react";
//import * as Google from "expo-auth-session/providers/google";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import firebase from "firebase/compat/app";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";
import { saveUser } from "../../frontend/src/consumo API/user";

const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};
const login = async (user, password) => {
  //navigate.replace("MenuTabBar")
  if (!isValidEmail(user)) {
    Toast.show({
      type: "error",
      text1: "Correo inválido",
      text2: "Ingresa un correo con formato correcto (ejemplo@dominio.com)",
      visibilityTime: 4000,
    });
    return;
  }

  if (!password) {
    Toast.show({
      type: "error",
      text1: "Contraseña vacía",
      text2: "Debes ingresar una contraseña",
      visibilityTime: 4000,
    });
    return;
  }
  try {
    //await firebase.auth().signInWithEmailAndPassword(user,password)
    await signInWithEmailAndPassword(auth, user, password);
  } catch (error) {
    console.log(error.code);

    let mensaje = "Ocurrió un error";
    if (error.code === "auth/invalid-email") {
      mensaje = "El correo no tiene un formato válido";
    } else if (error.code === "auth/invalid-login-credentials") {
      mensaje = "Credenciales incorrectas";
    }
    Toast.show({
      type: "error",
      text1: "Error",
      text2: mensaje,
      visibilityTime: 4000,
    });
  }
};
const Logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.log("Error al cerrar sesión:", error);
  }
};

/*const useGoogleLogin = () => {
    const navigation = useNavigation(); 
    const [request, response, promptAsync] = Google.useAuthRequest({
        androidClientId: "885910158482-j3c9hmir4hmp8gah72f59gu73f9g10qs.apps.googleusercontent.com"
        
    });

    React.useEffect( () => {
        if (response?.type === "success") {
            const { id_token } = response.authentication;
            const credential = GoogleAuthProvider.credential(id_token);
            signInWithCredential(auth, credential)
                .then((userCredential) => {
                    console.log("Usuario logueado con Google:", userCredential.user.email);
                    navigation.replace("MenuTabBar");
                })
                .catch((error) => {
                    console.log("Error al autenticar con Google:", error);
                });
        }
    }, [response]);

    return { promptAsync };
};*/

const registerUser = async (email, pass, name) => {
  if (!email || !pass || !name) {
    Toast.show({
      type: "error",
      text1: "Campos vacíos",
      text2: "Asegúrate que todos los campos estén completos",
      visibilityTime: 4000,
    });
    return;
  }
  if (!isValidEmail(email)) {
    Toast.show({
      type: "error",
      text1: "Correo inválido",
      text2: "Ingresa un correo con formato correcto (ejemplo@dominio.com)",
      visibilityTime: 4000,
    });
    return; // no sigue al login si el correo no es válido
  }
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      pass
    );

    await sendEmailVerification(userCredential.user);

    /*await setDoc(doc(db, "users", userCredential.user.uid), {
            name: name.trim(),
            email: email.trim(),
            uid: userCredential.user.uid
        });*/
    //lleno la base de mongo db
    saveUser(userCredential.user.uid, name, email);
    Toast.show({
      type: "success",
      text1: "Usuario Creado",
      text2: "Revisa tu bandeja de entrada, y verifica tu correo",
      visibilityTime: 4000,
    });
  } catch (error) {
    console.log("Error al registrar:", error);
    let mensaje = "Ocurrió un error";
    if (error.code === "auth/email-already-in-use") {
      mensaje = "Ya posees una cuenta, restaura tu contraseña";
    } else if (error.code === "auth/weak-password") {
      mensaje = "Coloca una contraseña de al menos 6 caracteres";
    }
    Toast.show({
      type: "error",
      text1: "Ups !!",
      text2: mensaje,
      visibilityTime: 4000,
    });
  }
};
const resendEmail = async () => {
  const user = auth.currentUser;
  if (user) {
    try {
      await sendEmailVerification(user);
      Toast.show({
        type: "success",
        text1: "Correo verificación",
        text2: "Revisa tu bandeja de entrada, y verifica tu correo",
        visibilityTime: 4000,
      });
    } catch (error) {
      console.log("Error al enviar correo:", error);
      Toast.show({
        type: "error",
        text1: "Error al reenviar correo",
        text2: "Upss!!, intenta nuevamente pasados unos segundos",
        visibilityTime: 4000,
      });
    }
  } else {
    alert("No hay usuario logueado");
  }
};

const changePassword = () => {
  const user = auth.currentUser;
  sendPasswordResetEmail(auth, user.email)
    .then(() => {
      Toast.show({
        type: "success",
        text1: "Cambio de contraseña",
        text2: "Revisa tu bandeja de entrada, y actualiza tu contraseña",
        visibilityTime: 4000,
      });
    })
    .catch((error) => {
      Toast.show({
        type: "error",
        text1: "Cambio de contraseña",
        text2: "Upsss!!, intenta más tarde",
        visibilityTime: 4000,
      });
    });
};
const forgetPasword = (email) => {
  if (email.trim()) {
    sendPasswordResetEmail(auth, email)
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Cambio de contraseña",
          text2: "Revisa tu bandeja de entrada, y actualiza tu contraseña",
          visibilityTime: 4000,
        });
      })
      .catch((error) => {
        Toast.show({
          type: "error",
          text1: "Cambio de contraseña",
          text2: "Upsss!!, intenta más tarde",
          visibilityTime: 4000,
        });
      });
  } else {
    Toast.show({
      type: "error",
      text1: "Campo vacío",
      text2: "Indica un correo electrónico en el recuadro (ejemplo@gmail.com)",
      visibilityTime: 4000,
    });
  }
};
export {
  login,
  Logout,
  //useGoogleLogin,
  registerUser,
  resendEmail,
  changePassword,
  forgetPasword,
};
