const express = require("express");
const {
  register,
  searchUser,
  updateUserName,
  updateImage,
  searchUserByEmail,
} = require("../controllers/authController");
const {
  CreateInvitation,
  getInvitation,
  ResolveInvitation,
} = require("../controllers/invitationsController");
const {
  CreateEvent,
  CreateCoOwner,
  CreateTaskForEvent,
  CreateSubtaskForEvent,
  getEvents,
  updateTask,
  deleteTask,
  updateSubTask,
  deleteSubtask,
} = require("../controllers/eventsController");
const router = express.Router();
//Rutas relacionadas con UserLogged
router.post("/register", register);
router.get("/searchUser/:uidFirebase", searchUser);
router.put("/updateUsername/:uidFirebase", updateUserName);
router.post("/Createevent", CreateEvent);
router.put("/updateImage/:uidFirebase", updateImage);

//buscar usuario por correo (emailUser)
router.get("/searchUserByEmail/:email", searchUserByEmail);

//rutas relacionadas con Invitaciones a proyectos
//crear
router.post("/CreateInvitation", CreateInvitation);
//aceptar la invitacion
router.put("/resolveInvitation/:id", ResolveInvitation);
router.post("/InviteAccept", CreateCoOwner);
//consultar las invitaciones por user
router.get("/getInvitationUser/:uidFirebase", getInvitation);

router.get("/eventsForUser/:uidFirebase", getEvents);
router.post("/TaskForEvent", CreateTaskForEvent);
router.put("/TaskForEvent", updateTask);
router.delete("/TaskForEvent/:idTask", deleteTask);

router.post("/SubtaskForEvent", CreateSubtaskForEvent);
router.put("/SubtaskForEvent", updateSubTask);
router.delete("/SubtaskForEvent/:idSubtask", deleteSubtask);
module.exports = router;
