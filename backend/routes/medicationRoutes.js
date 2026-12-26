const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/medicationController");

const router = express.Router();
router.use(protect);

router.get("/", c.listMedications);
router.post("/", c.createMedication);
router.get("/today", c.getTodayDoses);
router.get("/adherence", c.getAdherence);
router.post("/doses", c.logDose);
router.patch("/:id/stop", c.stopMedication);

module.exports = router;