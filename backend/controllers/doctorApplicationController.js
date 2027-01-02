const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const DoctorApplication = require("../models/DoctorApplication");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { DIR } = require("../middleware/uploadDoctorDocs");

const KINDS = ["registration", "degree", "id"];
const SIGNATURES = { ".pdf": [0x25, 0x50, 0x44, 0x46], ".jpg": [0xff, 0xd8, 0xff], ".png": [0x89, 0x50, 0x4e, 0x47] };

// The file type header must match the extension, so a renamed file is rejected
const looksValid = (file) => {
  const sig = SIGNATURES[path.extname(file.filename)];
  const buf = Buffer.alloc(4);
  const fd = fs.openSync(file.path, "r");
  fs.readSync(fd, buf, 0, 4, 0);
  fs.closeSync(fd);
  return Boolean(sig) && sig.every((b, i) => buf[i] === b);
};

const removeFiles = (files) =>
  Object.values(files || {}).flat().forEach((f) => fs.unlink(f.path, () => {}));

const toApp = (a) => {
  const u = a.user && a.user.name !== undefined ? a.user : null;
  return {
    id: a._id,
    name: u ? u.name : undefined,
    email: u ? u.email : undefined,
    registrationNo: a.registrationNo,
    specialty: a.specialty,
    clinic: a.clinic,
    phone: a.phone,
    status: a.status,
    documents: a.documents.map((d) => ({ kind: d.kind, originalName: d.originalName })),
    checks: a.checks,
    reviewNote: a.reviewNote,
    reason: a.reason,
    submittedAt: a.createdAt,
    reviewedAt: a.reviewedAt,
  };
};

const audit = (actor, text) => AuditLog.create({ actor, text });

exports.apply = async (req, res) => {
  const files = req.files || {};
  try {
    if (["doctor", "admin"].includes(req.user.role)) {
      removeFiles(files);
      return res.status(400).json({ message: "This account cannot apply as a doctor" });
    }

    const registrationNo = String(req.body.registrationNo || "").trim().toUpperCase();
    const specialty = String(req.body.specialty || "").trim();
    const clinic = String(req.body.clinic || "").trim();
    const phone = String(req.body.phone || "").trim();

    if (!/^[A-Z0-9\-\/ ]{3,30}$/.test(registrationNo)) {
      removeFiles(files);
      return res.status(400).json({ message: "Enter a valid registration number" });
    }
    if (!specialty || !clinic || !phone) {
      removeFiles(files);
      return res.status(400).json({ message: "Specialty, clinic and phone are required" });
    }
    if (!KINDS.every((k) => files[k] && files[k][0])) {
      removeFiles(files);
      return res.status(400).json({ message: "Upload all three documents" });
    }
    if (!KINDS.every((k) => looksValid(files[k][0]))) {
      removeFiles(files);
      return res.status(400).json({ message: "A file is not a real PDF, JPG or PNG" });
    }

    if (await DoctorApplication.exists({ user: req.user.id, status: "pending" })) {
      removeFiles(files);
      return res.status(409).json({ message: "You already have an application under review" });
    }
    // The same registration number cannot be used by two people
    if (await DoctorApplication.exists({ registrationNo, status: { $in: ["pending", "approved"] } })) {
      removeFiles(files);
      return res.status(409).json({ message: "An application with this registration number already exists" });
    }

    const application = await DoctorApplication.create({
      user: req.user.id,
      registrationNo,
      specialty,
      clinic,
      phone,
      documents: KINDS.map((kind) => {
        const f = files[kind][0];
        return { kind, file: f.filename, originalName: f.originalname.slice(0, 150), mimeType: f.mimetype, size: f.size };
      }),
    });
    res.status(201).json({ application: toApp(application) });
  } catch (err) {
    removeFiles(files);
    res.status(500).json({ message: "Could not submit the application" });
  }
};

exports.mine = async (req, res) => {
  try {
    const application = await DoctorApplication.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ application: application ? toApp(application) : null });
  } catch (err) {
    res.status(500).json({ message: "Could not load the application" });
  }
};

exports.list = async (req, res) => {
  try {
    const applications = await DoctorApplication.find()
      .sort({ createdAt: 1 })
      .populate("user", "name email");
    res.json({ applications: applications.map(toApp) });
  } catch (err) {
    res.status(500).json({ message: "Could not load applications" });
  }
};

// Sends one document to the administrator. The view is written to the audit log.
exports.document = async (req, res) => {
  try {
    const { id, kind } = req.params;
    if (!mongoose.isValidObjectId(id) || !KINDS.includes(kind)) {
      return res.status(400).json({ message: "Invalid request" });
    }
    const application = await DoctorApplication.findById(id).populate("user", "name");
    const doc = application && application.documents.find((d) => d.kind === kind);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const filePath = path.join(DIR, path.basename(doc.file));
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: "File is missing" });

    await audit(req.user.id, `Admin viewed the ${kind} document of ${application.user.name}.`);
    res.set({
      "Content-Type": doc.mimeType,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    });
    res.sendFile(filePath);
  } catch (err) {
    res.status(500).json({ message: "Could not open the document" });
  }
};

exports.review = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application" });
    }
    const { decision } = req.body;
    const checks = req.body.checks || {};
    const note = String(req.body.note || "").slice(0, 500);
    const reason = String(req.body.reason || "").trim().slice(0, 500);

    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ message: "Decision must be approved or rejected" });
    }

    const application = await DoctorApplication.findById(req.params.id).populate("user", "name email role");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status !== "pending") {
      return res.status(400).json({ message: "This application was already reviewed" });
    }

    const done = {
      registryChecked: checks.registryChecked === true,
      certificateMatches: checks.certificateMatches === true,
      idMatches: checks.idMatches === true,
      degreeValid: checks.degreeValid === true,
    };

    if (decision === "approved") {
      if (!Object.values(done).every(Boolean)) {
        return res.status(400).json({ message: "Complete every check before approving" });
      }
      if (application.user.role === "admin") {
        return res.status(400).json({ message: "An administrator cannot become a doctor" });
      }
      await User.updateOne({ _id: application.user._id }, { role: "doctor" });
    } else if (!reason) {
      return res.status(400).json({ message: "A reason is required to reject" });
    }

    application.status = decision;
    application.checks = done;
    application.reviewNote = note;
    application.reason = decision === "rejected" ? reason : "";
    application.reviewedBy = req.user.id;
    application.reviewedAt = new Date();
    await application.save();

    const admin = await User.findById(req.user.id).select("name");
    await audit(
      req.user.id,
      decision === "approved"
        ? `${admin.name || "Admin"} approved ${application.user.name} (registration ${application.registrationNo}).`
        : `${admin.name || "Admin"} rejected ${application.user.name}: ${reason}`
    );

    // A failed email must not undo the decision
    try {
      await sendEmail({
        to: application.user.email,
        subject: decision === "approved" ? "Your EpiBridge doctor account is approved" : "Your EpiBridge doctor application",
        text:
          decision === "approved"
            ? "Your doctor application was approved. Log out and log in again to open the doctor portal."
            : `Your doctor application was not approved.\n\nReason: ${reason}\n\nYou can apply again with corrected documents.`,
      });
    } catch (mailErr) {
      console.error("Could not send the decision email");
    }

    res.json({ application: toApp(application) });
  } catch (err) {
    res.status(500).json({ message: "Could not review the application" });
  }
};

exports.auditLog = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ audit: logs.map((l) => ({ id: l._id, at: l.createdAt, text: l.text })) });
  } catch (err) {
    res.status(500).json({ message: "Could not load the audit log" });
  }
};