const mongoose = require("mongoose");
const Medication = require("../models/Medication");
const DoseLog = require("../models/DoseLog");
const { hasPatientAccess, dayKeyFrom, DAY_RE, TIME_RE } = require("../utils/patientAccess");

// Check the patient id and access. Returns true when the response was already sent.
const denyUnlessAccess = async (req, res, patient) => {
  if (!patient || !mongoose.isValidObjectId(patient)) {
    res.status(400).json({ message: "A valid patient is required" });
    return true;
  }
  if (!(await hasPatientAccess(req.user.id, patient))) {
    res.status(403).json({ message: "You do not have access to this patient" });
    return true;
  }
  return false;
};

// Only patients and caregivers manage medication (doctors have read only access later)
const isCarer = (req) => ["patient", "caregiver"].includes(req.user.role);

const activeOn = (med, day) => med.startDate <= day && (!med.endDate || med.endDate >= day);

exports.listMedications = async (req, res) => {
  try {
    const { patient } = req.query;
    if (await denyUnlessAccess(req, res, patient)) return;
    const medications = await Medication.find({ patient }).sort({ active: -1, createdAt: -1 });
    res.json({ medications });
  } catch (err) {
    res.status(500).json({ message: "Could not load medication" });
  }
};

exports.createMedication = async (req, res) => {
  try {
    const { patient, name, dosage, times, startDate, notes } = req.body;
    if (!isCarer(req)) return res.status(403).json({ message: "Forbidden" });
    if (await denyUnlessAccess(req, res, patient)) return;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Medication name is required" });
    }
    const cleanTimes = Array.isArray(times) ? [...new Set(times.map(String))] : [];
    if (cleanTimes.length === 0 || cleanTimes.length > 8 || !cleanTimes.every((t) => TIME_RE.test(t))) {
      return res.status(400).json({ message: "Add between 1 and 8 valid times (HH:MM)" });
    }
    if (startDate && !DAY_RE.test(startDate)) {
      return res.status(400).json({ message: "Invalid start date" });
    }

    const medication = await Medication.create({
      patient,
      createdBy: req.user.id,
      name: String(name).trim(),
      dosage: dosage ? String(dosage).trim() : "",
      times: cleanTimes.sort(),
      startDate: dayKeyFrom(startDate),
      notes: notes ? String(notes).slice(0, 500) : "",
    });
    res.status(201).json({ medication });
  } catch (err) {
    res.status(500).json({ message: "Could not save medication" });
  }
};

exports.stopMedication = async (req, res) => {
  try {
    if (!isCarer(req)) return res.status(403).json({ message: "Forbidden" });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid medication" });
    }
    const medication = await Medication.findById(req.params.id);
    if (!medication) return res.status(404).json({ message: "Medication not found" });
    if (await denyUnlessAccess(req, res, String(medication.patient))) return;

    medication.active = false;
    medication.endDate = dayKeyFrom(req.body && req.body.date);
    await medication.save();
    res.json({ medication });
  } catch (err) {
    res.status(500).json({ message: "Could not stop medication" });
  }
};

// All doses due on one day with their status
exports.getTodayDoses = async (req, res) => {
  try {
    const { patient } = req.query;
    if (await denyUnlessAccess(req, res, patient)) return;
    const day = dayKeyFrom(req.query.date);

    const meds = (await Medication.find({ patient })).filter((m) => activeOn(m, day));
    const logs = await DoseLog.find({ patient, date: day });
    const logMap = new Map(logs.map((l) => [`${l.medication}_${l.time}`, l.status]));

    const doses = meds
      .flatMap((m) =>
        m.times.map((time) => ({
          id: `${m._id}_${time}`,
          medicationId: m._id,
          name: m.name,
          dosage: m.dosage,
          time,
          status: logMap.get(`${m._id}_${time}`) || "pending",
        }))
      )
      .sort((a, b) => a.time.localeCompare(b.time));

    res.json({ date: day, doses });
  } catch (err) {
    res.status(500).json({ message: "Could not load today's doses" });
  }
};

exports.logDose = async (req, res) => {
  try {
    const { patient, medication, time, status } = req.body;
    if (!isCarer(req)) return res.status(403).json({ message: "Forbidden" });
    if (await denyUnlessAccess(req, res, patient)) return;

    if (!mongoose.isValidObjectId(medication)) {
      return res.status(400).json({ message: "Invalid medication" });
    }
    if (!TIME_RE.test(String(time))) return res.status(400).json({ message: "Invalid time" });
    if (!["taken", "skipped"].includes(status)) {
      return res.status(400).json({ message: "Status must be taken or skipped" });
    }

    const med = await Medication.findOne({ _id: medication, patient });
    if (!med || !med.times.includes(time)) {
      return res.status(404).json({ message: "Dose not found" });
    }

    // Logging the same dose again only changes its status
    const log = await DoseLog.findOneAndUpdate(
      { medication, date: dayKeyFrom(req.body.date), time },
      { $set: { patient, user: req.user.id, status } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ log });
  } catch (err) {
    res.status(500).json({ message: "Could not log dose" });
  }
};

// Share of due doses that were taken over the last N days (up to and including the given date)
exports.getAdherence = async (req, res) => {
  try {
    const { patient } = req.query;
    if (await denyUnlessAccess(req, res, patient)) return;

    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 90);
    const end = new Date(`${dayKeyFrom(req.query.date)}T00:00:00Z`);
    const keys = Array.from({ length: days }, (_, i) => {
      const d = new Date(end);
      d.setUTCDate(d.getUTCDate() - (days - 1 - i));
      return d.toISOString().slice(0, 10);
    });

    const meds = await Medication.find({ patient });
    const taken = await DoseLog.find({ patient, date: { $in: keys }, status: "taken" });

    const byDay = keys.map((date) => ({
      date,
      expected: meds.filter((m) => activeOn(m, date)).reduce((sum, m) => sum + m.times.length, 0),
      taken: taken.filter((l) => l.date === date).length,
    }));
    const expected = byDay.reduce((s, d) => s + d.expected, 0);
    const takenTotal = byDay.reduce((s, d) => s + d.taken, 0);

    res.json({
      days,
      expected,
      taken: takenTotal,
      percent: expected ? Math.round((takenTotal / expected) * 100) : null,
      byDay,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not calculate adherence" });
  }
};