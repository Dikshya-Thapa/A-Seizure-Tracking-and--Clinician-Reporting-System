const mongoose = require("mongoose");

const SEIZURE_TYPES = [
  "focal",
  "generalized_tonic_clonic",
  "absence",
  "myoclonic",
  "atonic",
  "unknown",
];

const seizureSchema = new mongoose.Schema(
  {
    // The user who logged the seizure
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // The patient the seizure belongs to. Older test records do not have one.
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    type: { type: String, enum: SEIZURE_TYPES, default: "unknown" },
    startedAt: { type: Date, required: true },
    durationSeconds: { type: Number, min: 0, default: 0 },
    triggers: [{ type: String, trim: true }],
    notes: { type: String, trim: true, maxlength: 1000 },
    // Generated on the device so an offline record is never saved twice
    clientId: { type: String },
  },
  { timestamps: true }
);

seizureSchema.index(
  { user: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: "string" } } }
);
seizureSchema.index({ patient: 1, startedAt: -1 });

module.exports = mongoose.model("Seizure", seizureSchema);
module.exports.SEIZURE_TYPES = SEIZURE_TYPES;