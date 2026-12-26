const crypto = require("crypto");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { hasPatientAccess } = require("../utils/patientAccess");

const populate = [
  { path: "patient", select: "name" },
  { path: "doctor", select: "name" },
];

exports.createAppointment = async (req, res) => {
  try {
    const { patient, doctor, startsAt, reason, mode } = req.body;
    if (!["patient", "caregiver"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (!patient || !mongoose.isValidObjectId(patient)) {
      return res.status(400).json({ message: "A valid patient is required" });
    }
    if (!(await hasPatientAccess(req.user.id, patient))) {
      return res.status(403).json({ message: "You do not have access to this patient" });
    }
    if (!doctor || !mongoose.isValidObjectId(doctor) || !(await User.exists({ _id: doctor, role: "doctor" }))) {
      return res.status(400).json({ message: "Choose a verified doctor" });
    }

    const when = new Date(startsAt);
    if (!startsAt || Number.isNaN(when.getTime()) || when <= new Date()) {
      return res.status(400).json({ message: "Choose a time in the future" });
    }
    const visitMode = mode === "in_person" ? "in_person" : "video";

    const appointment = await Appointment.create({
      patient,
      doctor,
      requestedBy: req.user.id,
      startsAt: when,
      reason: reason ? String(reason).slice(0, 500) : "",
      mode: visitMode,
      videoRoom: visitMode === "video" ? `EpiBridge-${crypto.randomUUID()}` : undefined,
    });
    res.status(201).json({ appointment });
  } catch (err) {
    res.status(500).json({ message: "Could not book appointment" });
  }
};

// Carers see a patient's appointments, doctors see their own
exports.listAppointments = async (req, res) => {
  try {
    let filter;
    if (req.user.role === "doctor") {
      filter = { doctor: req.user.id };
    } else {
      const { patient } = req.query;
      if (!patient || !mongoose.isValidObjectId(patient)) {
        return res.status(400).json({ message: "A valid patient is required" });
      }
      if (!(await hasPatientAccess(req.user.id, patient))) {
        return res.status(403).json({ message: "You do not have access to this patient" });
      }
      filter = { patient };
    }
    const appointments = await Appointment.find(filter).sort({ startsAt: 1 }).populate(populate);
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: "Could not load appointments" });
  }
};

// Doctors confirm, complete or decline. Carers can only cancel.
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid appointment" });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const isDoctor = req.user.role === "doctor" && String(appointment.doctor) === req.user.id;
    const isCarer = await hasPatientAccess(req.user.id, appointment.patient);
    const allowed = isDoctor ? ["confirmed", "completed", "cancelled"] : isCarer ? ["cancelled"] : [];

    if (!allowed.includes(status)) {
      return res.status(403).json({ message: "You cannot make this change" });
    }
    if (["completed", "cancelled"].includes(appointment.status)) {
      return res.status(400).json({ message: "This appointment is already closed" });
    }

    appointment.status = status;
    await appointment.save();
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ message: "Could not update appointment" });
  }
};