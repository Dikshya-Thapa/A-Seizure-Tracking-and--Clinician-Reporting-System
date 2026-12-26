const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One thread per patient and doctor
conversationSchema.index({ patient: 1, doctor: 1 }, { unique: true });

module.exports = mongoose.model("Conversation", conversationSchema);