const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  createPatient,
  getMyPatients,
  inviteUser,
  getInvitations,
  acceptInvitation,
  declineInvitation,
} = require("../controllers/patientController");

const router = express.Router();

router.use(protect, authorize("patient", "caregiver"));

router.post("/", createPatient);
router.get("/", getMyPatients);
router.get("/invitations", getInvitations);
router.post("/invitations/:id/accept", acceptInvitation);
router.post("/invitations/:id/decline", declineInvitation);
router.post("/:id/invite", inviteUser);

module.exports = router;