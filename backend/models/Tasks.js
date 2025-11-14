const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  idTask: { type: Number, required: true, unique: true },
  nameTask: { type: String, required: true },
  description: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  Assignee: { type: String }, //Solo el nombre del usuario en texto plano
  priority: {
    type: String,
    enum: ["baja", "media", "alta"],
    required: true,
  },
  idEvent: { type: Number, required: true },
  idEventGoogle: { type: Number, required: true },
});

module.exports = mongoose.model("task", TaskSchema);
