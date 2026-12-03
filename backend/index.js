require("dotenv").config();

for (const key of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Copy backend/.env.example to backend/.env and fill it in.`);
    process.exit(1);
  }
}

const { createServer } = require("http");
const { Server } = require("socket.io");
const { app, allowedOrigins } = require("./src/app");
const connectDB = require("./src/config/db");
const { readToken } = require("./src/middleware/auth");
const Conversation = require("./src/models/Conversation");

connectDB();

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
});

// Controllers emit notifications and chat messages through this.
app.set("io", io);

// A socket must present the same login token as the API.
io.use((socket, next) => {
  const userId = readToken(socket.handshake.auth?.token);
  if (!userId) return next(new Error("unauthorized"));
  socket.data.userId = userId;
  next();
});

io.on("connection", (socket) => {
  const { userId } = socket.data;

  // One room per user, so every open tab gets that user's notifications.
  socket.join(`user:${userId}`);

  // Only participants may listen to a conversation.
  socket.on("joinConversation", async (conversationId) => {
    try {
      const member = await Conversation.exists({
        _id: conversationId,
        participants: userId,
      });
      if (member) socket.join(String(conversationId));
    } catch {
      // malformed id: ignore
    }
  });

  socket.on("leaveConversation", (conversationId) => {
    socket.leave(String(conversationId));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
