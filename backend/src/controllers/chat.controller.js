const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const { isObjectId } = require("../utils/validate");

// A conversation, only if the logged-in user takes part in it.
const findOwnConversation = (conversationId, userId) => {
  if (!isObjectId(conversationId)) return null;
  return Conversation.findOne({ _id: conversationId, participants: userId });
};

const notFound = (res) =>
  res.status(404).json({ message: "Chat not found." });

// @desc    Conversations of the logged-in user
// @route   GET /api/chat/conversations
const getConversations = async (req, res) => {
  const conversations = await Conversation.find({ participants: req.userId })
    .sort({ updatedAt: -1 })
    .populate("participants", "name");

  res.json(conversations);
};

// @desc    One conversation
// @route   GET /api/chat/conversation/:conversationId
const getConversation = async (req, res) => {
  const conversation = await findOwnConversation(
    req.params.conversationId,
    req.userId
  )?.populate("participants", "name skills portfolio");

  if (!conversation) return notFound(res);
  res.json(conversation);
};

// @desc    Messages of a conversation, oldest first
// @route   GET /api/chat/messages/:conversationId
const getMessages = async (req, res) => {
  const conversation = await findOwnConversation(
    req.params.conversationId,
    req.userId
  );
  if (!conversation) return notFound(res);

  const messages = await Message.find({ conversation: conversation._id })
    .populate("sender", "name")
    .sort({ createdAt: 1 });

  res.json(messages);
};

// @desc    Send a message as the logged-in user
// @route   POST /api/chat/messages
const sendMessage = async (req, res) => {
  const { conversationId } = req.body || {};
  const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";

  if (!content) {
    return res.status(400).json({ message: "Message is empty." });
  }
  if (content.length > 2000) {
    return res.status(400).json({ message: "Keep messages under 2000 characters." });
  }

  const conversation = await findOwnConversation(conversationId, req.userId);
  if (!conversation) return notFound(res);

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.userId,
    content,
  });
  await message.populate("sender", "name");

  // Keeps the newest chats on top of the list
  await Conversation.updateOne(
    { _id: conversation._id },
    { $set: { updatedAt: new Date() } }
  );

  // The server relays the saved message, so nobody can push fake messages
  // into a room. The sender's own tab ignores it by id.
  const io = req.app.get("io");
  if (io) io.to(String(conversation._id)).emit("receiveMessage", message);

  res.status(201).json(message);
};

// @desc    Mark the other person's messages as seen
// @route   PATCH /api/chat/messages/:conversationId/seen
const markMessagesSeen = async (req, res) => {
  const conversation = await findOwnConversation(
    req.params.conversationId,
    req.userId
  );
  if (!conversation) return notFound(res);

  const unseen = await Message.find({
    conversation: conversation._id,
    sender: { $ne: req.userId },
    seen: false,
  }).select("_id");

  const messageIds = unseen.map((m) => String(m._id));
  if (messageIds.length) {
    await Message.updateMany({ _id: { $in: messageIds } }, { $set: { seen: true } });

    const io = req.app.get("io");
    if (io) {
      io.to(String(conversation._id)).emit("messageSeen", {
        conversationId: String(conversation._id),
        messageIds,
      });
    }
  }

  res.json({ updatedCount: messageIds.length, messageIds });
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesSeen,
  getConversation,
};
