const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");
const { hasPatientAccess } = require("../utils/patientAccess");

// The doctor of the thread, or anyone with accepted access to its patient
const canOpen = async (user, convo) =>
  (user.role === "doctor" && String(convo.doctor) === user.id) ||
  hasPatientAccess(user.id, convo.patient);

// Verified doctors a patient can write to
exports.listDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor" }).select("name").sort({ name: 1 });
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: "Could not load doctors" });
  }
};

exports.listConversations = async (req, res) => {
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
    const conversations = await Conversation.find(filter)
      .sort({ lastMessageAt: -1 })
      .populate("patient", "name")
      .populate("doctor", "name");
    res.json({ conversations });
  } catch (err) {
    res.status(500).json({ message: "Could not load conversations" });
  }
};

// Start a thread with a doctor, or return the existing one
exports.startConversation = async (req, res) => {
  try {
    const { patient, doctor } = req.body;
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

    const conversation = await Conversation.findOneAndUpdate(
      { patient, doctor },
      { $setOnInsert: { patient, doctor } },
      { new: true, upsert: true }
    );
    res.status(201).json({ conversation });
  } catch (err) {
    res.status(500).json({ message: "Could not start conversation" });
  }
};

exports.listMessages = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid conversation" });
    }
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!(await canOpen(req.user, convo))) {
      return res.status(403).json({ message: "You do not have access to this conversation" });
    }
    const messages = await Message.find({ conversation: convo._id })
      .sort({ createdAt: 1 })
      .limit(500)
      .populate("sender", "name role");
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: "Could not load messages" });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid conversation" });
    }
    const body = String((req.body && req.body.body) || "").trim();
    if (!body) return res.status(400).json({ message: "Message cannot be empty" });
    if (body.length > 2000) return res.status(400).json({ message: "Message is too long" });

    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!(await canOpen(req.user, convo))) {
      return res.status(403).json({ message: "You do not have access to this conversation" });
    }

    const message = await Message.create({ conversation: convo._id, sender: req.user.id, body });
    convo.lastMessageAt = new Date();
    await convo.save();
    res.status(201).json({ message });
  } catch (err) {
    res.status(500).json({ message: "Could not send message" });
  }
};