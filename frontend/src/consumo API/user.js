import axios from "axios";
import { Platform } from "react-native";
import { auth } from "../../../backend/firebaseFunction/config";
import Toast from "react-native-toast-message";

const BASE_URL =
  Platform.OS === "android"
    ? "http://192.168.0.7:5000"
    : "http://localhost:5000";

//USUARIOS 

const saveUser = async (uid, name, correo) => {
  await axios.post(`${BASE_URL}/api/PersonalCalendar/register`, {
    uidFirebase: uid,
    emailUser: correo,
    nameUser: name,
  });
};

const getUser = async () => {
  const uid = auth.currentUser.uid;
  const result = await axios.get(
    `${BASE_URL}/api/PersonalCalendar/searchUser/${uid}`
  );
  return result.data;
};

const updateUserName = async (name) => {
  try {
    const uid = await getUser();
    console.log(uid.uidFirebase);
    const result = await axios.put(
      `${BASE_URL}/api/PersonalCalendar/updateUsername/${uid.uidFirebase}`,
      {
        nameUser: name,
      }
    );
    Toast.show({
      type: "success",
      text1: "Actualizado !!",
      text2: "Nuevo username guardado",
      visibilityTime: 4000,
    });
  } catch (error) {
    Toast.show({
      type: "error",
      text1: "Upss !!",
      text2: "No se pudo actualizar tu username",
      visibilityTime: 4000,
    });
    console.error("No se pudo actualizar el username" + error.mensaje);
  }
};

// buscar usuario por correo (emailUser en Mongo)
const getUserByEmail = async (email) => {
  const result = await axios.get(
    `${BASE_URL}/api/PersonalCalendar/searchUserByEmail/${encodeURIComponent(
      email
    )}`
  );
  return result.data; 
};

// INVITACIONES 

const InvitationPerUser = async () => {
  const dataUser = await getUser();
  const result = await axios.get(
    `${BASE_URL}/api/PersonalCalendar/getInvitationUser/${dataUser.uidFirebase}`
  );
  return result.data;
};

const Resolve = async (id, idEvent, flag) => {
  try {
    await axios.put(
      `${BASE_URL}/api/PersonalCalendar/resolveInvitation/${id}`,
      { flag }
    );

    if (flag) {
      const idUser = await getUser();
      await axios.post(`${BASE_URL}/api/PersonalCalendar/InviteAccept`, {
        idUser: idUser.uidFirebase,
        idEvent,
      });
      Toast.show({
        type: "success",
        text1: "Aceptaste la solicitud !!",
        text2: "Puedes ver este evento en tu calendario",
        visibilityTime: 4000,
      });
    } else {
      flag= true;
      await axios.put(
      `${BASE_URL}/api/PersonalCalendar/resolveInvitation/${id}`,
      {flag}
    );

      Toast.show({
        type: "error",
        text1: "Rechazaste la solicitud !!",
        visibilityTime: 4000,
      });
    }
  } catch (error) {
    console.error("Error en Resolve:", error.response?.data || error.message);
    Toast.show({
      type: "error",
      text1: "Error al procesar la invitación",
      text2: error.response?.data?.message || error.message,
      visibilityTime: 4000,
    });
  }
};

const updateImage = async (image) => {
  const uid = await getUser();
  const result = await axios.put(
    `${BASE_URL}/api/PersonalCalendar/updateImage/${uid.uidFirebase}`,
    {
      image: image,
    }
  );
  if (result) {
    Toast.show({
      type: "success",
      text1: "Foto de perfil actualizada !!",
      visibilityTime: 4000,
    });
  }
};

export {
  saveUser,
  getUser,
  updateUserName,
  getUserByEmail, 
  InvitationPerUser,
  Resolve,
  updateImage,
};
