const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

// Outside any public folder. Files are only served through the admin route.
const DIR = path.join(__dirname, "..", "private_uploads", "doctor-applications");
fs.mkdirSync(DIR, { recursive: true });

const ALLOWED = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, DIR),
    // A random name, so the uploaded name is never used on disk
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(new Error("Only PDF, JPG or PNG files are allowed")),
}).fields([
  { name: "registration", maxCount: 1 },
  { name: "degree", maxCount: 1 },
  { name: "id", maxCount: 1 },
]);

const uploadDocs = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    const message = err.code === "LIMIT_FILE_SIZE" ? "Each file must be 5 MB or smaller" : err.message;
    res.status(400).json({ message });
  });

module.exports = { uploadDocs, DIR };