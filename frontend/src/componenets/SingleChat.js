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
import Picker, { Emoji } from "emoji-picker-react";
import cellchat from "../Images/cellchat.jpg";
import { truncate } from "../config/TimeLogics";

import io from "socket.io-client";
import DeleteButton from "./miscelleneous/DeleteButton";
import ScheduleModal from "./miscelleneous/ScheduleModal";
const ENDPOINT = "http://localhost:5000";
var socket, selectedChatCompare;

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
      socket.emit("join chat", selectedChat._id);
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
    socket = io();
    socket.emit("setup", user);
    socket.on("connected", () => setSocketConnected(true));
    socket.on("typing", () => setIsTyping(true));
    socket.on("stop typing", () => setIsTyping(false));
  }, []);

  useEffect(() => {
    fetchAllMessages();

    selectedChatCompare = selectedChat;
  }, [selectedChat]);

  useEffect(() => {
    socket.on("message received", (newMessageRecieved) => {
      if (
        !selectedChatCompare ||
        selectedChatCompare._id !== newMessageRecieved.chat._id
      ) {
        if (!notification.includes(newMessageRecieved)) {
          setNotification([newMessageRecieved, ...notification]);
          setFetchAgain(!fetchAgain);
        }
      } else {
        setMessages([...messages, newMessageRecieved]);
      }
    });
  });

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
            h={{ base: "72px", md: "80px" }}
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
                  <Text fontSize="12px" color="#16A34A">Online</Text>
                </Box>
                <Box ml="auto">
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
              <Box className="messages" flex="1" minH="0" overflowY="auto" py={4}>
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
              px={{ base: 3, md: 5 }}
              pb={{ base: 3, md: 4 }}
              flexShrink={0}
            >
              <Box position="relative" display="flex" alignItems="flex-end" gap={2} bg="#F8FAFC" border="1px solid #E2E8F0" borderRadius="14px" p={2}>
                {showEmojiPicker && (
                  <Box position="absolute" bottom="64px" left="0" zIndex={5} boxShadow="lg">
                    <Picker onEmojiClick={emojiValue} />
                  </Box>
                )}
                <IconButton aria-label="Add emoji" icon={<BsEmojiLaughingFill size="19px" />} onClick={handlePickerOpen} variant="ghost" color="#64748B" />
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
                  minH="44px"
                  maxH="160px"
                  py={2}
                  resize="none"
                  aria-label="Message"
                />
                <Tooltip label="Attachments">
                  <IconButton aria-label="Attach file" icon={<AttachmentIcon />} onClick={sendImage} variant="ghost" color="#64748B" isDisabled />
                </Tooltip>
                <IconButton aria-label="Send message" icon={<ArrowRightIcon />} onClick={sendMessageOnClick} bg="#4338CA" color="white" _hover={{ bg: "#3730A3" }} borderRadius="10px" />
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
          <img
            src={cellchat}
            alt="cell-chat"
            style={{ width: "250px", height: "250px" }}
          />
          {/* <Text fontSize={"3xl"} pb={3} fontFamily={"Work Sans"}>
            Click On a User to Start Chat
          </Text> */}
        </Box>
      )}
    </Box>
  );
};

export default SingleChat;
