const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["registration", "degree", "id"], required: true },
    file: { type: String, required: true }, // random name on disk
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    registrationNo: { type: String, required: true, trim: true, uppercase: true, maxlength: 30 },
    specialty: { type: String, required: true, trim: true, maxlength: 100 },
    clinic: { type: String, required: true, trim: true, maxlength: 150 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    documents: [documentSchema],
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    // What the administrator confirmed before approving
    checks: {
      registryChecked: { type: Boolean, default: false },
      certificateMatches: { type: Boolean, default: false },
      idMatches: { type: Boolean, default: false },
      degreeValid: { type: Boolean, default: false },
    },
    reviewNote: { type: String, maxlength: 500, default: "" },
    reason: { type: String, maxlength: 500, default: "" }, // rejection reason
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DoctorApplication", applicationSchema);