const Patient = require("../models/Patient");
const CareRelationship = require("../models/CareRelationship");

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