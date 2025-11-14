const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const UserLogged = require("../models/UserLogged");

const register = async (req, res) => {
  try {
    const { uidFirebase, emailUser, nameUser } = req.body;
    const usuarioExistente = await UserLogged.findOne({ uidFirebase });
    if (usuarioExistente) {
      return res.status(400).json({ mensaje: "El usuario ya existe" });
    }
    const nuevoUsuario = new UserLogged({ uidFirebase, emailUser, nameUser });
    await nuevoUsuario.save();

    return res.status(201).json({
      mensaje: "Usuario registrado exitosamente",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};

const searchUser = async (req, res) => {
  try {
    const { uidFirebase } = req.params;
    const result = await UserLogged.findOne({ uidFirebase });
    if (!result) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json(result);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};

const updateUserName = async (req, res) => {
  try {
    const { uidFirebase } = req.params;
    const { nameUser } = req.body;
    const updatedUser = await UserLogged.findOneAndUpdate(
      { uidFirebase },
      { nameUser },
      { new: true }
    );
    res.json(updatedUser);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};

const updateImage = async (req, res) => {
  try {
    const { uidFirebase } = req.params;
    const { image } = req.body;
    const updatedUser = await UserLogged.findOneAndUpdate(
      { uidFirebase },
      { image },
      { new: true }
    );
    res.json(updatedUser);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};

const searchUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;

    const user = await UserLogged.findOne({ emailUser: email });

    if (!user) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json(user);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      mensaje: "Error en el servidor (backend)",
      error: error.message,
    });
  }
};

module.exports = { register, searchUser, updateUserName, updateImage,searchUserByEmail, };
