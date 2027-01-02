const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { uploadDocs } = require("../middleware/uploadDoctorDocs");
const c = require("../controllers/doctorApplicationController");

const router = express.Router();
router.use(protect);

router.post("/", uploadDocs, c.apply);
router.get("/mine", c.mine);

router.get("/", authorize("admin"), c.list);
router.get("/audit", authorize("admin"), c.auditLog);
router.get("/:id/documents/:kind", authorize("admin"), c.document);
router.post("/:id/review", authorize("admin"), c.review);

module.exports = router;