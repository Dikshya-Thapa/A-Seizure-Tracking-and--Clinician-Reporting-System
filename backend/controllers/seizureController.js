const mongoose = require("mongoose");
const Seizure = require("../models/Seizure");
const CareRelationship = require("../models/CareRelationship");

const { SEIZURE_TYPES, RECOVERY_STATES } = Seizure;

// True when the user has accepted access to the patient
const hasPatientAccess = async (userId, patientId) => {
  const link = await CareRelationship.exists({
    patient: patientId,
    user: userId,
    status: "accepted",
  });
  return Boolean(link);
};

exports.createSeizure = async (req, res) => {
  try {
    const {
      patient,
      type,
      startedAt,
      durationSeconds,
      triggers,
      notes,
      recovery,
      recoveryMinutes,
      clientId,
    } = req.body;

    if (!patient || !mongoose.isValidObjectId(patient)) {
      return res.status(400).json({ message: "A valid patient is required" });
    }
    if (!(await hasPatientAccess(req.user.id, patient))) {
      return res.status(403).json({ message: "You do not have access to this patient" });
    }

    const started = new Date(startedAt);
    if (!startedAt || Number.isNaN(started.getTime())) {
      return res.status(400).json({ message: "A valid start time is required" });
    }
    if (started > new Date()) {
      return res.status(400).json({ message: "Start time cannot be in the future" });
    }

    const seizureType = type || "unknown";
    if (!SEIZURE_TYPES.includes(seizureType)) {
      return res.status(400).json({ message: "Invalid seizure type" });
    }

    const duration = durationSeconds === undefined ? 0 : Number(durationSeconds);
    if (!Number.isFinite(duration) || duration < 0) {
      return res.status(400).json({ message: "Invalid duration" });
    }

    if (notes && String(notes).length > 1000) {
      return res.status(400).json({ message: "Notes are too long" });
    }

    if (recovery && !RECOVERY_STATES.includes(recovery)) {
      return res.status(400).json({ message: "Invalid recovery value" });
    }
    const recoveryMins = recoveryMinutes === undefined ? undefined : Number(recoveryMinutes);
    if (recoveryMins !== undefined && (!Number.isFinite(recoveryMins) || recoveryMins < 0)) {
      return res.status(400).json({ message: "Invalid recovery minutes" });
    }

    const cleanTriggers = Array.isArray(triggers)
      ? triggers.map((t) => String(t).trim()).filter(Boolean)
      : [];

    // A repeated request with the same clientId returns the saved record
    if (clientId) {
      const existing = await Seizure.findOne({ user: req.user.id, clientId });
      if (existing) {
        return res.status(200).json({ seizure: existing });
      }
    }

    try {
      const seizure = await Seizure.create({
        user: req.user.id,
        patient,
        type: seizureType,
        startedAt: started,
        durationSeconds: Math.round(duration),
        triggers: cleanTriggers,
        notes,
        recovery: recovery || undefined,
        recoveryMinutes: recoveryMins,
        clientId,
      });
      return res.status(201).json({ seizure });
    } catch (err) {
      // Two requests with the same clientId arrived at the same time
      if (err.code === 11000 && clientId) {
        const existing = await Seizure.findOne({ user: req.user.id, clientId });
        if (existing) {
          return res.status(200).json({ seizure: existing });
        }
      }
      throw err;
    }
  } catch (err) {
    res.status(500).json({ message: "Could not save seizure" });
  }
};

exports.getSeizures = async (req, res) => {
  try {
    const { patient } = req.query;

    if (!patient || !mongoose.isValidObjectId(patient)) {
      return res.status(400).json({ message: "A valid patient is required" });
    }
    if (!(await hasPatientAccess(req.user.id, patient))) {
      return res.status(403).json({ message: "You do not have access to this patient" });
    }

    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const seizures = await Seizure.find({ patient })
      .sort({ startedAt: -1 })
      .limit(limit);

    res.json({ seizures });
  } catch (err) {
    res.status(500).json({ message: "Could not load seizures" });
  }
};