const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  createPatient,
  getMyPatients,
  inviteUser,
} = require("../controllers/patientController");

const router = express.Router();

router.use(protect, authorize("patient", "caregiver"));

router.post("/", createPatient);
router.get("/", getMyPatients);
router.post("/:id/invite", inviteUser);

module.exports = router;