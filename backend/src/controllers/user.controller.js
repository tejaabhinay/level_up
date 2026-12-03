const User = require("../models/user");
const { signToken } = require("../middleware/auth");
const { hashPassword } = require("../utils/password");
const {
  AVAILABILITY,
  isEmail,
  cleanSkills,
  cleanUrl,
} = require("../utils/validate");

// @desc    Register new user
// @route   POST /api/users/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, availability, skills, lookingFor, portfolio = {} } =
    req.body || {};

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanHave = cleanSkills(skills);
  const cleanWant = cleanSkills(lookingFor);

  if (!cleanName || !cleanEmail || !password || !availability) {
    return res.status(400).json({ message: "Please fill in every required field." });
  }
  if (!isEmail(cleanEmail)) {
    return res.status(400).json({ message: "That email address doesn't look right." });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Use a password of at least 8 characters." });
  }
  if (!AVAILABILITY.includes(availability)) {
    return res.status(400).json({ message: "Pick what you're available for." });
  }
  if (!cleanHave.length || !cleanWant.length) {
    return res
      .status(400)
      .json({ message: "Pick at least one skill you have and one you're looking for." });
  }

  const links = {
    github: cleanUrl(portfolio.github),
    linkedin: cleanUrl(portfolio.linkedin),
    codingProfile: cleanUrl(portfolio.codingProfile),
  };
  if (Object.values(links).includes(null)) {
    return res.status(400).json({ message: "Profile links must be web addresses." });
  }
  if (!links.github || !links.linkedin) {
    return res.status(400).json({ message: "GitHub and LinkedIn links are required." });
  }

  const existingUser = await User.exists({ email: cleanEmail });
  if (existingUser) {
    return res.status(409).json({ message: "You're already registered. Log in instead." });
  }

  try {
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      availability,
      skills: cleanHave,
      lookingFor: cleanWant,
      portfolio: links,
    });

    res.status(201).json({ token: signToken(user._id), user });
  } catch (error) {
    // Two sign-ups with the same email at the same moment
    if (error.code === 11000) {
      return res.status(409).json({ message: "You're already registered. Log in instead." });
    }
    throw error;
  }
};

module.exports = { registerUser };
