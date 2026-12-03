const User = require("../models/user");
const TeamRequest = require("../models/TeamRequest");
const Conversation = require("../models/Conversation");

// What other users may see about a match: never their email.
const PUBLIC_FIELDS = "name availability skills lookingFor portfolio";

const asList = (value) =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);

const overlap = (a, b) => a.filter((x) => b.includes(x)).length;

// How well two people cover each other's needs, 0-100. Each side counts
// half: the share of what I want that they have, and the reverse.
const compatibility = (me, other) => {
  const iWant = asList(me.lookingFor);
  const theyWant = asList(other.lookingFor);
  const theyCover = iWant.length ? overlap(asList(other.skills), iWant) / iWant.length : 0;
  const iCover = theyWant.length ? overlap(asList(me.skills), theyWant) / theyWant.length : 0;
  return Math.round(((theyCover + iCover) / 2) * 100);
};

// @desc    Get compatible matches for the logged-in user
// @route   GET /api/match
// @access  Private
const getMatches = async (req, res) => {
  const userId = req.userId;

  const currentUser = await User.findById(userId);
  if (!currentUser) {
    return res.status(404).json({ message: "User not found" });
  }

  // Accounts from before availability existed have no cluster to match in
  if (!currentUser.availability) {
    return res.json([]);
  }

  const lookingFor = asList(currentUser.lookingFor);
  const skills = asList(currentUser.skills);

  // Same cluster, and the interest is mutual: they have what I'm looking
  // for, and they're looking for something I have.
  const matches = await User.find({
    _id: { $ne: userId },
    availability: currentUser.availability,
    skills: { $in: lookingFor },
    lookingFor: { $in: skills },
  })
    .select(PUBLIC_FIELDS)
    .lean();

  if (!matches.length) return res.json([]);

  const ids = matches.map((m) => m._id);
  const [requests, conversations] = await Promise.all([
    TeamRequest.find({
      status: "pending",
      $or: [
        { fromUser: userId, toUser: { $in: ids } },
        { toUser: userId, fromUser: { $in: ids } },
      ],
    }).lean(),
    Conversation.find({ participants: userId }).select("participants").lean(),
  ]);

  const chatWith = new Map();
  for (const c of conversations) {
    for (const p of c.participants) {
      if (String(p) !== userId) chatWith.set(String(p), String(c._id));
    }
  }

  const result = matches.map((m) => {
    const id = String(m._id);
    let connection = { status: "none" };

    if (chatWith.has(id)) {
      connection = { status: "connected", conversationId: chatWith.get(id) };
    } else {
      const sent = requests.find((r) => String(r.toUser) === id);
      const received = requests.find((r) => String(r.fromUser) === id);
      if (received) connection = { status: "received", token: received.token };
      else if (sent) connection = { status: "sent" };
    }

    return { ...m, compatibility: compatibility(currentUser, m), connection };
  });

  result.sort((a, b) => b.compatibility - a.compatibility);
  res.json(result);
};

module.exports = { getMatches };
