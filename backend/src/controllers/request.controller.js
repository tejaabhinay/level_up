const { v4: uuidv4 } = require("uuid");
const TeamRequest = require("../models/TeamRequest");
const User = require("../models/user");
const Conversation = require("../models/Conversation");
const { isObjectId } = require("../utils/validate");

// Push a notification to every open tab of one user.
const notify = (req, userId, payload) => {
  const io = req.app.get("io");
  if (io) io.to(`user:${userId}`).emit("new_notification", payload);
};

// @desc    Send a team-up request
// @route   POST /api/requests
// @access  Private
const sendRequest = async (req, res) => {
  const fromUser = req.userId;
  const { toUser } = req.body || {};

  if (!isObjectId(toUser)) {
    return res.status(400).json({ message: "Pick someone to team up with." });
  }
  if (fromUser === toUser) {
    return res.status(400).json({ message: "You can't send a request to yourself." });
  }

  const [sender, receiver] = await Promise.all([
    User.findById(fromUser).select("name"),
    User.findById(toUser).select("name"),
  ]);
  if (!sender || !receiver) {
    return res.status(404).json({ message: "That user no longer exists." });
  }

  const alreadyConnected = await Conversation.exists({
    participants: { $all: [fromUser, toUser] },
  });
  if (alreadyConnected) {
    return res.status(409).json({ message: "You're already teamed up. Open the chat." });
  }

  const pending = await TeamRequest.findOne({
    status: "pending",
    $or: [
      { fromUser, toUser },
      { fromUser: toUser, toUser: fromUser },
    ],
  });
  if (pending) {
    const theyAsked = String(pending.fromUser) === toUser;
    return res.status(409).json({
      message: theyAsked
        ? `${receiver.name} already sent you a request. Check your notifications.`
        : "Request already sent.",
    });
  }

  const token = uuidv4();
  const request = await TeamRequest.create({ fromUser, toUser, token });

  notify(req, toUser, {
    id: String(request._id),
    title: "New team request",
    body: `${sender.name} wants to collaborate with you.`,
    url: `/request/${token}`,
  });

  res.status(201).json({ message: "Request sent" });
};

// @desc    Pending requests sent to the logged-in user
// @route   GET /api/requests/incoming
// @access  Private
const getIncomingRequests = async (req, res) => {
  const requests = await TeamRequest.find({
    toUser: req.userId,
    status: "pending",
  })
    .sort({ createdAt: -1 })
    .populate("fromUser", "name skills portfolio");

  res.json(requests.filter((r) => r.fromUser));
};

// @desc    Accept or reject a request sent to the logged-in user
// @route   PATCH /api/requests/:id
// @access  Private
const updateRequestStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!["accepted", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  if (!isObjectId(req.params.id)) {
    return res.status(404).json({ message: "Request not found" });
  }

  const request = await TeamRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ message: "Request not found" });
  }
  if (String(request.toUser) !== req.userId) {
    return res.status(403).json({ message: "Only the person who received this request can answer it." });
  }
  if (request.status !== "pending") {
    return res.status(409).json({ message: `This request was already ${request.status}.` });
  }

  // Conditional update, so a double click can't answer the request twice
  const answered = await TeamRequest.findOneAndUpdate(
    { _id: request._id, status: "pending" },
    { $set: { status } },
    { new: true }
  );
  if (!answered) {
    return res.status(409).json({ message: "This request was already answered." });
  }

  if (status === "rejected") {
    return res.json({ message: "Request rejected" });
  }

  let conversation = await Conversation.findOne({ request: request._id });
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [request.fromUser, request.toUser],
      request: request._id,
    });
  }

  const accepter = await User.findById(req.userId).select("name");
  notify(req, String(request.fromUser), {
    id: `accepted-${request._id}`,
    title: "Request accepted",
    body: `${accepter?.name || "Your match"} accepted. Say hello!`,
    url: `/chat/${conversation._id}`,
  });

  res.json({ message: "Request accepted", conversationId: conversation._id });
};

// @desc    A request, looked up by the link in its notification
// @route   GET /api/requests/token/:token
// @access  Private (only the person it was sent to)
const getRequestByToken = async (req, res) => {
  const request = await TeamRequest.findOne({ token: req.params.token }).populate(
    "fromUser",
    "name skills portfolio"
  );

  if (!request || !request.fromUser) {
    return res.status(404).json({ message: "This request link is invalid." });
  }
  if (String(request.toUser) !== req.userId) {
    return res
      .status(403)
      .json({ message: "This request was sent to a different account." });
  }
  if (request.status !== "pending") {
    return res.status(410).json({ message: `This request was already ${request.status}.` });
  }

  res.json(request);
};

module.exports = {
  sendRequest,
  getIncomingRequests,
  updateRequestStatus,
  getRequestByToken,
};
