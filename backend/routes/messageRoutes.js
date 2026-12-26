const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/messageController");

const router = express.Router();
router.use(protect);

router.get("/doctors", c.listDoctors);
router.get("/conversations", c.listConversations);
router.post("/conversations", c.startConversation);
router.get("/conversations/:id/messages", c.listMessages);
router.post("/conversations/:id/messages", c.sendMessage);

module.exports = router;