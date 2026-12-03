const express = require("express");
const {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesSeen,
  getConversation,
} = require("../controllers/chat.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);
router.get("/conversations", getConversations);
router.get("/conversation/:conversationId", getConversation);
router.get("/messages/:conversationId", getMessages);
router.post("/messages", sendMessage);
router.patch("/messages/:conversationId/seen", markMessagesSeen);

module.exports = router;
