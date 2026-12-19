const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["patient", "caregiver", "doctor", "admin"],
      default: "patient",
    },
    // bcrypt hash only. Never returned by queries unless asked for with .select("+passwordHash")
    passwordHash: { type: String, select: false },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);