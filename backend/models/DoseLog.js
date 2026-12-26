const mongoose = require("mongoose");

const doseLogSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    medication: { type: mongoose.Schema.Types.ObjectId, ref: "Medication", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:MM
    status: { type: String, enum: ["taken", "skipped"], required: true },
  },
  { timestamps: true }
);

// One record per dose slot
doseLogSchema.index({ medication: 1, date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model("DoseLog", doseLogSchema);