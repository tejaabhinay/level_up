const express = require("express");
const {
  sendRequest,
  getIncomingRequests,
  updateRequestStatus,
  getRequestByToken,
} = require("../controllers/request.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);
router.post("/", sendRequest);
router.get("/incoming", getIncomingRequests);
router.get("/token/:token", getRequestByToken);
router.patch("/:id", updateRequestStatus);

module.exports = router;
