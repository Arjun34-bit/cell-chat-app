const express = require("express");
const { protect } = require("../Middleware/authMiddleware");
const {
  sendMessage,
  fetchMessage,
  markChatRead,
} = require("../controllers/messageControllers");

const router = express.Router();

router.route("/").post(protect, sendMessage);
router.route("/read/:chatId").put(protect, markChatRead);
router.route("/:chatId").get(protect, fetchMessage);

module.exports = router;
