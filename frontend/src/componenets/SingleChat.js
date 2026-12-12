import React, { useEffect, useRef, useState } from "react";
import { ChatState } from "../Context/ChatProvider";
import {
  Avatar,
  Box,
  FormControl,
  IconButton,
  Spinner,
  Textarea,
  Text,
  Tooltip,
  useToast,
} from "@chakra-ui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  AttachmentIcon,
  InfoOutlineIcon,
} from "@chakra-ui/icons";
// import { FaSmile } from "react-icons/fa";
import {
  getImage,
  getSender,
  getSenderFull,
} from "../config/ChatLogics";
import ProfileModal from "./miscelleneous/ProfileModal";
import UpdateGroupChatModal from "./miscelleneous/UpdateGroupChatModal";
import axios from "axios";
import "./style.css";
import ScrollableChat from "./ScrollableChat";
import Lottie from "lottie-react";
import animationData from "../animation/typing.json";
import { BsEmojiLaughingFill } from "react-icons/bs";
import { BsCameraVideo, BsTelephone, BsSearch, BsTypeBold, BsTypeUnderline, BsListUl } from "react-icons/bs";
import Picker, { Emoji } from "emoji-picker-react";
import cellchat from "../Images/cellchat.jpg";
import { truncate } from "../config/TimeLogics";

import DeleteButton from "./miscelleneous/DeleteButton";
import ScheduleModal from "./miscelleneous/ScheduleModal";

const SingleChat = ({ fetchAgain, setFetchAgain }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  // const [onlineUsers, setOnlineUsers] = useState([]);
  // const [loggedUser, setLoggedUser] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messageInputRef = useRef(null);
  const toast = useToast();

  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRation: "xMidYMid slice",
    },
  };

  const {
    user,
    selectedChat,
    setSelectedChat,
    notification,
    setNotification,
    chat,
    setChat,
    incomingMessage,
    socket,
    onlineUserIds,
    messageReceipt,
  } = ChatState();

  const handlePickerOpen = () => {
    setShowEmojiPicker(!showEmojiPicker);
  };

  const emojiValue = (e, emoji) => {
    let msg = newMessage;
    msg += e.emoji;
    setNewMessage(msg);
  };

  const fetchAllMessages = async () => {
    if (!selectedChat) return;

    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(
        `/api/messages/${selectedChat._id}`,
        config
      );
      setMessages(data);
      setLoading(false);
      socket?.emit("join chat", selectedChat._id);
      socket?.emit("messages read", { chatId: selectedChat._id, userId: user._id });
    } catch (error) {
      toast({
        title: "Could not fetch Messages",
        status: "error",
        duration: 3000,
        position: "bottom",
        isClosable: true,
      });
      setLoading(false);
      return;
    }
  };

  useEffect(() => {
    if (!socket) return;
    setSocketConnected(true);
    const startTyping = () => setIsTyping(true);
    const stopTyping = () => setIsTyping(false);
    socket.on("typing", startTyping);
    socket.on("stop typing", stopTyping);
    return () => { socket.off("typing", startTyping); socket.off("stop typing", stopTyping); };
  }, [socket]);

  useEffect(() => {
    fetchAllMessages();

  }, [selectedChat]);

  useEffect(() => {
    if (!incomingMessage || String(incomingMessage.chat?._id) !== String(selectedChat?._id)) return;
    setMessages((current) => current.some((item) => item._id === incomingMessage._id) ? current : [...current, incomingMessage]);
    axios.put(`/api/messages/read/${selectedChat._id}`, {}, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(() => socket?.emit("messages read", { chatId: selectedChat._id, userId: user._id }))
      .catch(() => {});
  }, [incomingMessage, selectedChat?._id, user.token]);

  useEffect(() => {
    if (!messageReceipt) return;
    setMessages((current) => current.map((message) => {
      if (messageReceipt.type === "delivered" && message._id === messageReceipt.messageId) {
        return { ...message, deliveredTo: Array.from(new Set([...(message.deliveredTo || []).map(String), String(messageReceipt.userId)])) };
      }
      if (messageReceipt.type === "read" && messageReceipt.messageIds?.includes(message._id)) {
        return { ...message, readBy: Array.from(new Set([...(message.readBy || []).map(String), String(messageReceipt.userId)])), deliveredTo: Array.from(new Set([...(message.deliveredTo || []).map(String), String(messageReceipt.userId)])) };
      }
      return message;
    }));
  }, [messageReceipt]);

  const sendMessageOnClick = async () => {
    if (!newMessage?.trim()) return;

    socket.emit("stop typing", selectedChat._id);
    try {
      const config = {
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      };

      setNewMessage("");
      if (messageInputRef.current) {
        messageInputRef.current.style.height = "44px";
        messageInputRef.current.style.overflowY = "hidden";
      }

      const { data } = await axios.post(
        "/api/messages/",
        { content: newMessage, chatId: selectedChat._id },
        config
      );

      socket.emit("new message", data);
      setMessages((currentMessages) => [...currentMessages, data]);
      setChat((current) => current.map((item) => item._id === selectedChat._id ? { ...item, latestMessage: data } : item).sort((a, b) => a._id === selectedChat._id ? -1 : b._id === selectedChat._id ? 1 : 0));
    } catch (error) {
      toast({
        title: "Could not send Message",
        status: "error",
        duration: 3000,
        position: "bottom",
        isClosable: true,
      });
    }
  };

  const sendMessage = (event) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    event.preventDefault();
    sendMessageOnClick();
  };

  const typingHandler = (e) => {
    setNewMessage(e.target.value);
    if (!socketConnected) {
      return;
    }
    if (!typing) {
      setTyping(true);
      socket.emit("typing", selectedChat._id);
    }
    let lastTypingTime = new Date().getTime();
    var timerLength = 3000;
    setTimeout(() => {
      var timeNow = new Date().getTime();
      var timeDiff = timeNow - lastTypingTime;

      if (timeDiff >= timerLength && typing) {
        socket.emit("stop typing", selectedChat._id);
        setTyping(false);
      }
    }, timerLength);
  };

  const sendImage = () => {};

  const applyFormat = (type) => {
    const input = messageInputRef.current;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selected = newMessage.slice(start, end) || (type === "bullet" ? "List item" : "text");
    let replacement;
    if (type === "bold") replacement = `**${selected}**`;
    if (type === "underline") replacement = `[u]${selected}[/u]`;
    if (type === "bullet") replacement = selected.split("\n").map((line) => line.startsWith("- ") ? line : `- ${line}`).join("\n");
    const next = `${newMessage.slice(0, start)}${replacement}${newMessage.slice(end)}`;
    setNewMessage(next);
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start, start + replacement.length); });
  };

  // const checkOnlineStatus = (c) => {
  //   const chatMember = c.users.find((member) => member !== loggedUser._id);
  //   const online = onlineUsers.find((user) => user.userid === chatMember._id);
  //   console.log(online);
  //   return online ? true : false;
  // };

  return (
    <Box w="100%" h="100%" display="flex" flexDir="column" bg="white">
      {selectedChat ? (
        <>
          <Box
            minH={{ base: "72px", md: "76px" }}
            px={{ base: 3, md: 5 }}
            w="100%"
            display={"flex"}
            alignItems={"center"}
            borderBottom="1px solid"
            borderColor="#E2E8F0"
            flexShrink={0}
          >
            <IconButton
              aria-label="Back to conversations"
              display={{ base: "flex", md: "none" }}
              icon={<ArrowLeftIcon />}
              onClick={() => setSelectedChat("")}
              mr={2}
              variant="ghost"
            />

            {!selectedChat.isGroupChat ? (
              <>
                <Avatar
                  mr={3}
                  size="md"
                  cursor="pointer"
                  name={getSender(user, selectedChat.users)}
                  src={getImage(user, selectedChat.users)}
                />
                <Box minW="0">
                  <Text fontSize={{ base: "16px", md: "18px" }} fontWeight="700" noOfLines={1}>
                    {truncate(getSender(user, selectedChat.users))}
                  </Text>
                  <Text fontSize="12px" color={onlineUserIds.includes(String(selectedChat.users.find((member) => String(member._id) !== String(user._id))?._id)) ? "#22A06B" : "#667085"}>{onlineUserIds.includes(String(selectedChat.users.find((member) => String(member._id) !== String(user._id))?._id)) ? "Online" : "Direct conversation"}</Text>
                </Box>
                <Box ml="auto" display="flex" gap={1}>
                  <Tooltip label="Video calls are coming soon"><IconButton aria-label="Video call unavailable" icon={<BsCameraVideo />} variant="ghost" isDisabled /></Tooltip>
                  <Tooltip label="Audio calls are coming soon"><IconButton aria-label="Audio call unavailable" icon={<BsTelephone />} variant="ghost" isDisabled /></Tooltip>
                  <Tooltip label="Conversation search is coming soon"><IconButton aria-label="Search conversation unavailable" icon={<BsSearch />} variant="ghost" isDisabled /></Tooltip>
                  <ProfileModal user={getSenderFull(user, selectedChat.users)}>
                    <IconButton aria-label="Conversation information" icon={<InfoOutlineIcon />} variant="ghost" />
                  </ProfileModal>
                </Box>
              </>
            ) : (
              <>
                <Avatar mr={3} size="md" name={selectedChat.chatName} src={selectedChat.pic} />
                <Box minW="0">
                  <Text fontSize={{ base: "16px", md: "18px" }} fontWeight="700" noOfLines={1}>
                    {truncate(selectedChat.chatName)}
                  </Text>
                  <Text fontSize="12px" color="#64748B">
                    {selectedChat.users?.length || 0} members
                  </Text>
                </Box>
                <Box ml="auto" display="flex" alignItems="center" gap={1}>
                  <Tooltip label="Video calls are coming soon"><IconButton aria-label="Video call unavailable" icon={<BsCameraVideo />} variant="ghost" isDisabled /></Tooltip>
                  <Tooltip label="Audio calls are coming soon"><IconButton aria-label="Audio call unavailable" icon={<BsTelephone />} variant="ghost" isDisabled /></Tooltip>
                  <UpdateGroupChatModal
                    fetchAgain={fetchAgain}
                    setFetchAgain={setFetchAgain}
                    fetchMessages={fetchAllMessages}
                  >
                    <IconButton aria-label="Group information" icon={<InfoOutlineIcon />} variant="ghost" />
                  </UpdateGroupChatModal>
                  <ScheduleModal
                    selectedChat={selectedChat}
                    messages={messages}
                    setMessages={setMessages}
                    setNewMessage={setNewMessage}
                  />
                </Box>
              </>
            )}
          </Box>
          <Box h="45px" px={{ base: 3, md: 6 }} borderBottom="1px solid #E5E7EF" display="flex" alignItems="flex-end" gap={6} flexShrink={0} overflowX="auto">
            <Text h="45px" display="flex" alignItems="center" borderBottom="3px solid #2563EB" color="#1D4ED8" fontSize="14px" fontWeight="700">Messages</Text>
            {['Files','Pinned','Links'].map((tab) => <Text key={tab} h="45px" display="flex" alignItems="center" color="#667085" fontSize="14px" whiteSpace="nowrap" title={`${tab} are coming soon`}>{tab}</Text>)}
          </Box>
          <Box
            display={"flex"}
            flexDir={"column"}
            w="100%"
            flex="1"
            minH="0"
            bg="#FCFDFE"
            overflow="hidden"
          >
            {loading ? (
              <Spinner size="lg" alignSelf="center" margin="auto" color="#6366F1" />
            ) : (
              <Box className="messages" flex="1" minH="0" overflowY="auto" py={4} bg="#F8F9FC">
                <ScrollableChat messages={messages} />
              </Box>
            )}
            {isTyping && (
              <Text px={{ base: 5, md: 8 }} pb={1} fontSize="12px" color="#64748B">
                Typing...
              </Text>
            )}
            <FormControl
              onKeyDown={sendMessage}
              isRequired
              position="relative"
              px={{ base: 3, md: 5 }}
              pb={{ base: 3, md: 4 }}
              flexShrink={0}
            >
              {showEmojiPicker && (
                <Box position="absolute" bottom="100%" left={{ base: 3, md: 5 }} zIndex={50} mb={2} boxShadow="0 16px 40px rgba(15,23,42,.18)" borderRadius="12px" overflow="hidden" maxW="calc(100vw - 24px)">
                  <Picker onEmojiClick={emojiValue} width="min(350px, calc(100vw - 24px))" />
                </Box>
              )}
              <Box position="relative" bg="white" border="1px solid #D8DDEA" borderRadius="16px" overflow="hidden" boxShadow="0 2px 8px rgba(29,36,51,.04)" _focusWithin={{ borderColor: "#2563EB", boxShadow: "0 0 0 3px rgba(37,99,235,.12)" }}>
                <Box h="38px" px={3} borderBottom="1px solid #EEF0F4" display="flex" alignItems="center" gap={1}>
                  <Tooltip label="Bold"><IconButton aria-label="Bold selected text" icon={<BsTypeBold />} size="sm" variant="ghost" color="#344054" onClick={() => applyFormat("bold")} /></Tooltip>
                  <Tooltip label="Underline"><IconButton aria-label="Underline selected text" icon={<BsTypeUnderline />} size="sm" variant="ghost" color="#344054" onClick={() => applyFormat("underline")} /></Tooltip>
                  <Tooltip label="Bulleted list"><IconButton aria-label="Create bulleted list" icon={<BsListUl />} size="sm" variant="ghost" color="#344054" onClick={() => applyFormat("bullet")} /></Tooltip>
                  <Text ml="auto" fontSize="11px" color="#98A2B3">Enter to send · Shift+Enter for new line</Text>
                </Box>
                <Box display="flex" alignItems="flex-end" gap={2} p={2}>
                <Textarea
                  ref={messageInputRef}
                  variant="unstyled"
                  placeholder="Write a message..."
                  onChange={(event) => {
                    const textarea = event.target;
                    textarea.style.height = "auto";
                    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
                    textarea.style.overflowY = textarea.scrollHeight > 160 ? "auto" : "hidden";
                    typingHandler(event);
                  }}
                  value={newMessage}
                  minH="48px"
                  maxH="160px"
                  py={2}
                  resize="none"
                  aria-label="Message"
                />
                <IconButton aria-label="Add emoji" icon={<BsEmojiLaughingFill size="19px" />} onClick={handlePickerOpen} variant="ghost" color="#667085" />
                <Tooltip label="Attachments are coming soon">
                  <IconButton aria-label="Attach file" icon={<AttachmentIcon />} onClick={sendImage} variant="ghost" color="#64748B" isDisabled />
                </Tooltip>
                <IconButton aria-label="Send message" icon={<ArrowRightIcon />} onClick={sendMessageOnClick} isDisabled={!newMessage.trim()} bg="#2563EB" color="white" _hover={{ bg: "#1D4ED8" }} borderRadius="11px" w="48px" h="48px" />
                </Box>
              </Box>
            </FormControl>
          </Box>
        </>
      ) : (
        <Box
          display="flex"
          alignItems={"center"}
          justifyContent={"center"}
          h="100%"
        >
          <Box textAlign="center" maxW="420px" px={6}>
            <Box mx="auto" mb={5} w="64px" h="64px" borderRadius="18px" bg="#DBEAFE" color="#2563EB" display="grid" placeItems="center" fontSize="28px" fontWeight="800">C</Box>
            <Text fontSize="24px" fontWeight="700" color="#1D2433">Welcome to Cell-Chat</Text>
            <Text mt={2} color="#667085">Select a conversation or use global search to start a new one.</Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default SingleChat;
