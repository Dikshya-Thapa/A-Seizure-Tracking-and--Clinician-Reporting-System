const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    dosage: { type: String, trim: true, maxlength: 100, default: "" },
    // Times of day in 24 hour HH:MM
    times: { type: [String], default: [] },
    // Day keys in YYYY-MM-DD
    startDate: { type: String, required: true },
    endDate: { type: String },
    active: { type: Boolean, default: true },
    notes: { type: String, maxlength: 500, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Medication", medicationSchema);