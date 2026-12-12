const express = require("express"); // importing express dependency.
const { chats } = require("./data/data.js");
const dotenv = require("dotenv"); //accessing the env variables.
const path = require("path");
const connectDB = require("./config/dbconfig");
const colors = require("colors");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const verificationRoutes = require("./routes/verificationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const Message = require("./Models/messageModel");

const { notFound, errorHandler } = require("./Middleware/errorMiddleware.js");

// Resolve from this file so startup works from either the repository root or
// the backend directory.
dotenv.config({ path: path.resolve(__dirname, "../.env") });
connectDB();
const app = express(); //creating instance for express.
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/otp", verificationRoutes);
app.use("/api/notification", notificationRoutes);
app.use("/api/schedule", scheduleRoutes);

//--------------Deployment---------

const __dirname1 = path.resolve();

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname1, "/frontend/build")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname1, "frontend", "build", "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("API is running successfully");
  });
}

//--------------Deployment---------

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000; //hiding the port value to public.

const server = app.listen(
  PORT,
  console.log(`Server started at Port ${PORT}`.yellow.bold)
);
const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  },
});

const activeUsers = new Map();

const broadcastActiveUsers = () => {
  io.emit("get-users", Array.from(activeUsers.keys()));
};

io.on("connection", (socket) => {
  console.log("Connected to socket.io");

  socket.on("setup", (userData) => {
    const userId = String(userData._id);
    socket.userId = userId;
    socket.join(userId);
    activeUsers.set(userId, (activeUsers.get(userId) || 0) + 1);
    socket.emit("connected");
    broadcastActiveUsers();
  });

  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User Joined Room " + room);
    // socket.emit("connected");
  });

  socket.on("typing", (room) => socket.in(room).emit("typing"));
  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

  socket.on("new message", async (newMessageReceived) => {
    var chat = newMessageReceived.chat;

    if (!chat.users) return console.log("chat.users not defined");

    const senderId = String(newMessageReceived.sender._id);
    const deliveredUserIds = [];
    chat.users.forEach((user) => {
      const recipientId = String(user._id);
      if (recipientId === senderId) return;
      io.to(recipientId).emit("message received", newMessageReceived);
      if (activeUsers.has(recipientId)) deliveredUserIds.push(recipientId);
    });

    if (deliveredUserIds.length) {
      try {
        await Message.findByIdAndUpdate(newMessageReceived._id, {
          $addToSet: { deliveredTo: { $each: deliveredUserIds } },
        });
        deliveredUserIds.forEach((userId) => {
          io.to(senderId).emit("message delivered", {
            messageId: String(newMessageReceived._id),
            userId,
          });
        });
      } catch (error) {
        console.error("Delivery receipt failed", error.message);
      }
    }
  });

  socket.on("message delivered", async ({ messageId, senderId, userId }) => {
    if (!messageId || !senderId || !userId || String(socket.userId) !== String(userId)) return;
    try {
      const message = await Message.findByIdAndUpdate(messageId, { $addToSet: { deliveredTo: userId } }, { new: true });
      if (message) io.to(String(senderId)).emit("message delivered", { messageId: String(message._id), userId: String(userId) });
    } catch (error) { console.error("Delivery receipt failed", error.message); }
  });

  socket.on("messages read", async ({ chatId, userId }) => {
    if (!chatId || !userId || String(socket.userId) !== String(userId)) return;
    try {
      await Message.updateMany(
        { chat: chatId, sender: { $ne: userId } },
        { $addToSet: { readBy: userId, deliveredTo: userId } }
      );
      const messages = await Message.find({ chat: chatId, sender: { $ne: userId } }).select("_id sender");
      const bySender = messages.reduce((result, message) => {
        const senderId = String(message.sender);
        (result[senderId] ||= []).push(String(message._id));
        return result;
      }, {});
      Object.entries(bySender).forEach(([senderId, messageIds]) => io.to(senderId).emit("messages read", { chatId: String(chatId), userId: String(userId), messageIds }));
    } catch (error) { console.error("Read receipt failed", error.message); }
  });

  socket.on("disconnect", () => {
    if (!socket.userId) return;
    const remaining = (activeUsers.get(socket.userId) || 1) - 1;
    if (remaining <= 0) activeUsers.delete(socket.userId);
    else activeUsers.set(socket.userId, remaining);
    broadcastActiveUsers();
  });
});
