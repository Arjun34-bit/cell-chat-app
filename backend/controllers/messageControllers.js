const asyncHandler = require("express-async-handler");
const User = require("../Models/userModel.js");
const Message = require("../Models/messageModel.js");
const Chat = require("../Models/chatModels.js");

const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId } = req.body;

  if (!content || !chatId) {
    console.log("Invalid data passed to request");
    res.sendStatus(400);
  }

  const authorizedChat = await Chat.findOne({ _id: chatId, users: req.user._id });
  if (!authorizedChat) {
    res.status(403);
    throw new Error("You are not a member of this conversation");
  }

  var newMessage = {
    sender: req.user._id,
    content: content,
    chat: chatId,
    readBy: [req.user._id],
    deliveredTo: [req.user._id],
  };

  try {
    var message = await Message.create(newMessage);

    message = await message.populate("sender", "name pic");
    message = await message.populate("chat");
    message = await User.populate(message, {
      path: "chat.users",
      select: "name pic phone",
    });

    await Chat.findByIdAndUpdate(req.body.chatId, {
      latestMessage: message,
    });
    res.json(message);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

const fetchMessage = asyncHandler(async (req, res) => {
  try {
    const authorizedChat = await Chat.findOne({ _id: req.params.chatId, users: req.user._id });
    if (!authorizedChat) {
      res.status(403);
      throw new Error("You are not a member of this conversation");
    }
    await Message.updateMany(
      { chat: req.params.chatId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id, deliveredTo: req.user._id } }
    );
    const messages = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name pic phone")
      .populate("chat");

    res.json(messages);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

const markChatRead = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.chatId, users: req.user._id });
  if (!chat) {
    res.status(404);
    throw new Error("Conversation not found");
  }
  await Message.updateMany(
    { chat: chat._id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id, deliveredTo: req.user._id } }
  );
  res.json({ chatId: String(chat._id), unreadCount: 0 });
});

module.exports = { sendMessage, fetchMessage, markChatRead };
