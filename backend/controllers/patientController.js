const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const CareRelationship = require("../models/CareRelationship");
const User = require("../models/User");

// Create a patient profile. The creator gets access straight away.
exports.createPatient = async (req, res) => {
  try {
    const { name, dateOfBirth, forSelf } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    let dob;
    if (dateOfBirth) {
      dob = new Date(dateOfBirth);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({ message: "Invalid date of birth" });
      }
    }

    const patient = await Patient.create({
      name: String(name).trim(),
      dateOfBirth: dob,
      // Link the profile to the creator's own account when it is their own profile
      user: forSelf ? req.user.id : undefined,
      createdBy: req.user.id,
    });

    await CareRelationship.create({
      patient: patient._id,
      user: req.user.id,
      status: "accepted",
      invitedBy: req.user.id,
    });

    res.status(201).json({ patient });
  } catch (err) {
    res.status(500).json({ message: "Could not create patient" });
  }
};

// List the patients the logged-in user can access
exports.getMyPatients = async (req, res) => {
  try {
    const links = await CareRelationship.find({
      user: req.user.id,
      status: "accepted",
    }).populate("patient");

    const patients = links.map((l) => l.patient).filter(Boolean);
    res.json({ patients });
  } catch (err) {
    res.status(500).json({ message: "Could not load patients" });
  }
};

// Invite another user to access a patient. The invite stays pending until accepted.
exports.inviteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid patient id" });
    }
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Only a user who already has access can invite others
    const access = await CareRelationship.findOne({
      patient: id,
      user: req.user.id,
      status: "accepted",
    });
    if (!access) {
      return res.status(403).json({ message: "You do not have access to this patient" });
    }

    const invitee = await User.findOne({ email });
    if (!invitee) {
      return res
        .status(404)
        .json({ message: "No account found for this email. Ask them to log in once first." });
    }
    if (!["patient", "caregiver"].includes(invitee.role)) {
      return res.status(400).json({ message: "This user cannot be invited" });
    }
    if (String(invitee._id) === String(req.user.id)) {
      return res.status(400).json({ message: "You already have access" });
    }

    const existing = await CareRelationship.findOne({ patient: id, user: invitee._id });
    if (existing) {
      if (existing.status === "revoked") {
        // Allow inviting again after access was removed
        existing.status = "pending";
        existing.invitedBy = req.user.id;
        await existing.save();
        return res.json({ relationship: existing });
      }
      return res.status(409).json({ message: `Already ${existing.status}` });
    }

    const relationship = await CareRelationship.create({
      patient: id,
      user: invitee._id,
      status: "pending",
      invitedBy: req.user.id,
    });

    res.status(201).json({ relationship });
  } catch (err) {
    res.status(500).json({ message: "Could not send invite" });
  }
};

// List the pending invitations for the logged-in user
exports.getInvitations = async (req, res) => {
  try {
    const invitations = await CareRelationship.find({
      user: req.user.id,
      status: "pending",
    })
      .populate("patient", "name dateOfBirth")
      .populate("invitedBy", "name email");

    res.json({ invitations });
  } catch (err) {
    res.status(500).json({ message: "Could not load invitations" });
  }
};

// Change the status of an invitation that belongs to the logged-in user
const respondToInvitation = (newStatus) => async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid invitation id" });
    }

    const invitation = await CareRelationship.findOne({
      _id: id,
      user: req.user.id,
      status: "pending",
    });
    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    invitation.status = newStatus;
    await invitation.save();
    res.json({ relationship: invitation });
  } catch (err) {
    res.status(500).json({ message: "Could not update invitation" });
  }
};

exports.acceptInvitation = respondToInvitation("accepted");
exports.declineInvitation = respondToInvitation("revoked");