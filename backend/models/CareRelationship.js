const mongoose = require("mongoose");

const careRelationshipSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    // The user who gets access (a caregiver, or the patient's own account)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "revoked"],
      default: "pending",
    },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// One link per patient and user
careRelationshipSchema.index({ patient: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("CareRelationship", careRelationshipSchema);