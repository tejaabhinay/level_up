const express = require("express");
const cors = require("cors");

// FRONTEND_URL may list several origins, comma-separated. When it is not
// set, any origin is allowed: the API uses bearer tokens, not cookies.
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((o) => o.trim().replace(/\/$/, ""))
  : true;

const app = express();

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.send("API running");
});

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/match", require("./routes/match.routes"));
app.use("/api/requests", require("./routes/request.routes"));
app.use("/api/chat", require("./routes/chat.routes"));

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Not found" });
});

// Express 5 forwards errors thrown in async handlers here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Malformed request body" });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Invalid data" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
});

module.exports = { app, allowedOrigins };
