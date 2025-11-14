const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  idEvent: { type: Number, required: true, unique: true },
  nameEvent: { type: String, required: true },
  descriptionEvent: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  priority: {
    type: String,
    enum: ["baja", "media", "alta"],
    required: true,
  },
  notification: { type: Boolean },
  ownerId: { type: String, required: true },
});

module.exports = mongoose.model("event", EventSchema);
