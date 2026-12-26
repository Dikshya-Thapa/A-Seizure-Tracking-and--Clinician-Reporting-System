const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/appointmentController");

const router = express.Router();
router.use(protect);

router.get("/", c.listAppointments);
router.post("/", c.createAppointment);
router.patch("/:id/status", c.updateStatus);

module.exports = router;