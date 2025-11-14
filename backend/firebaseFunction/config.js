//firebase credentials
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBZJMAtTSD-wdHYOVsAUzghzcjSVhbIvPg",
  authDomain: "personalcalendar-7a767.firebaseapp.com",
  projectId: "personalcalendar-7a767",
  storageBucket: "personalcalendar-7a767.firebasestorage.app",
  messagingSenderId: "885910158482",
  appId: "1:885910158482:web:b9509c621adf8c3b58fa4b",
  measurementId: "G-3QWDQCDYL2",
};
const app = initializeApp(firebaseConfig);
/*if(!firebase.apps.lenght){
   app = initializeApp(firebaseConfig)
}*/
// Inicializa Auth con persistencia nativa (AsyncStorage)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
const db = getFirestore(app);
//export {firebase,auth}
export { auth, db };
