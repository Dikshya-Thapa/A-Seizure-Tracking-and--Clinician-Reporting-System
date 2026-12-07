const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { createPatient, getMyPatients } = require("../controllers/patientController");

const router = express.Router();

router.use(protect, authorize("patient", "caregiver"));

router.post("/", createPatient);
router.get("/", getMyPatients);

module.exports = router;