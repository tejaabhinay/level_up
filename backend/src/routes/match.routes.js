const express = require("express");
const { getMatches } = require("../controllers/match.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);
router.get("/", getMatches);

module.exports = router;
