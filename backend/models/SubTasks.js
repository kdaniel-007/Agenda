const mongoose = require("mongoose");

const SubtaskSchema = new mongoose.Schema({
  idSubtask: { type: Number, required: true, unique: true },
  nameSubtask: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  Assignee: { type: String }, //Solo el nombre del usuario en texto plano
  idTask: { type: Number, required: true },
  idEventGoogle: { type: Number, required: true },
});

module.exports = mongoose.model("subtask", SubtaskSchema);
