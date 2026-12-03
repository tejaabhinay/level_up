const User = require("../models/user");
const { signToken } = require("../middleware/auth");
const { hashPassword, verifyPassword } = require("../utils/password");

const WRONG_LOGIN = "Wrong email or password.";

// @desc    Log in with email and password
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash"
  );
  if (!user) {
    return res.status(401).json({ message: WRONG_LOGIN });
  }

  if (user.passwordHash) {
    if (!(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ message: WRONG_LOGIN });
    }
  } else {
    // Accounts created before passwords existed: the first password used
    // to log in becomes the account's password from then on.
    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Choose a password of at least 8 characters for your account." });
    }
    // updateOne, not save(): very old accounts may miss fields that are
    // required today, and that must not block them from logging in.
    await User.updateOne(
      { _id: user._id },
      { $set: { passwordHash: await hashPassword(password) } }
    );
  }

  res.json({ token: signToken(user._id), user });
};

module.exports = { login };
