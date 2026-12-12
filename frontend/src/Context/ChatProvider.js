import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import { getNotificationPreferences, playNotificationSound, resetNotificationSoundSession, shouldPlayNotificationSound, unlockNotificationSound } from "../services/notificationSound.service";

const { createContext, useContext, useState, useEffect, useRef } = require("react");

const ChatContext = createContext();

const ChatProvider = ({ children }) => {
  const [user, setUser] = useState();
  const [buttonColor, setButtonColor] = useState("green");
  const [selectedChat, setSelectedChat] = useState();
  const [chat, setChat] = useState([]);
  const [notification, setNotification] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [incomingMessage, setIncomingMessage] = useState(null);
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [messageReceipt, setMessageReceipt] = useState(null);
  const selectedChatRef = useRef();

  const navigate = useNavigate();

  useEffect(() => { selectedChatRef.current = selectedChat; }, [selectedChat]);

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    setUser(JSON.parse(localStorage.getItem("userInfo")));
    // console.log(userInfo);

    if (!userInfo) {
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    if (!user?._id) return;
    const connection = io(process.env.REACT_APP_SOCKET_URL || window.location.origin, {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
    });
    setSocket(connection);
    const onConnect = () => connection.emit("setup", user);
    const unlock = () => unlockNotificationSound();
    window.addEventListener("pointerdown", unlock, { once: true });
    const onMessage = (message) => {
      connection.emit("message delivered", { messageId: message._id, senderId: message.sender?._id, userId: user._id });
      setIncomingMessage(message);
      setChat((current) => {
        const chatId = String(message.chat?._id || message.chat);
        return current.map((item) => String(item._id) === chatId
          ? { ...item, latestMessage: message, unreadCount: String(selectedChatRef.current?._id) === chatId ? 0 : (item.unreadCount || 0) + 1 }
          : item).sort((a, b) => String(a._id) === chatId ? -1 : String(b._id) === chatId ? 1 : 0);
      });
      const incomingChatId = String(message.chat?._id || message.chat);
      if (String(selectedChatRef.current?._id || "") !== incomingChatId) {
        setNotification((current) => current.some((item) => item._id === message._id) ? current : [message, ...current]);
      }
      const preferences = getNotificationPreferences(user._id);
      if (shouldPlayNotificationSound({ message, currentUser: user, activeConversationId: selectedChatRef.current?._id, preferences })) playNotificationSound(preferences.volume);
    };
    const onUsers = (ids) => setOnlineUserIds(Array.isArray(ids) ? ids.map(String) : []);
    const onDelivered = ({ messageId, userId }) => setMessageReceipt({ type: "delivered", messageId, userId, at: Date.now() });
    const onRead = ({ messageIds, userId }) => setMessageReceipt({ type: "read", messageIds, userId, at: Date.now() });
    connection.on("connect", onConnect);
    connection.on("message received", onMessage);
    connection.on("get-users", onUsers);
    connection.on("message delivered", onDelivered);
    connection.on("messages read", onRead);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      connection.off("connect", onConnect);
      connection.off("message received", onMessage);
      connection.off("get-users", onUsers);
      connection.off("message delivered", onDelivered);
      connection.off("messages read", onRead);
      connection.disconnect();
      resetNotificationSoundSession();
      setSocket(null);
    };
  }, [user?._id]);

  return (
    <ChatContext.Provider
      value={{
        user,
        setUser,
        selectedChat,
        setSelectedChat,
        chat,
        setChat,
        notification,
        setNotification,
        buttonColor,
        setButtonColor,
        loggedIn,
        setLoggedIn,
        incomingMessage,
        socket,
        onlineUserIds,
        messageReceipt,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const ChatState = () => {
  return useContext(ChatContext);
};

export default ChatProvider;
