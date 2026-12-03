const jwt = require("jsonwebtoken");

const TOKEN_TTL = "7d";

const signToken = (userId) =>
  jwt.sign({ userId: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_TTL,
  });

// Returns the user id inside a valid token, or null.
const readToken = (token) => {
  if (!token) return null;
  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    return userId ? String(userId) : null;
  } catch {
    return null;
  }
};

// Every protected route takes the caller's identity from the token, never
// from an id in the URL or body, so nobody can act as somebody else.
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  const userId = readToken(token);

  if (!userId) {
    return res
      .status(401)
      .json({ message: "Please log in to continue." });
  }

  req.userId = userId;
  next();
};

module.exports = { signToken, readToken, requireAuth };
