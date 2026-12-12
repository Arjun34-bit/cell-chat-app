import React, { useEffect, useRef, useState } from "react";
import { ChatState } from "../Context/ChatProvider";
import { Avatar, Box, Button, IconButton, Input, InputGroup, InputLeftElement, Stack, Text, useToast } from "@chakra-ui/react";
import { SearchIcon, AddIcon } from "@chakra-ui/icons";
import axios from "axios";
import {
  AtSignIcon,
  CloseIcon,
  DeleteIcon,
  SmallAddIcon,
} from "@chakra-ui/icons";
import ChatLoading from "./ChatLoading";
import { getImage, getSender, getSenderFull } from "../config/ChatLogics";
import GroupChatModal from "./miscelleneous/GroupChatModal";
import DeleteButton from "./miscelleneous/DeleteButton";
import ProfileModal from "./miscelleneous/ProfileModal";
import { decryptMessage } from "../config/Encryption";
import NotificationSettings from "./miscelleneous/NotificationSettings";
import { BellIcon } from "@chakra-ui/icons";

const MyChats = ({ setFetchAgain, fetchAgain, online }) => {
  // window.location.reload(false);
  const [loggedUser, setLoggedUser] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [menuOperation, setMenuOperation] = useState();
  const [socketConnected, setSocketConnected] = useState(false);

  const [showOperations, setShowOperations] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const { user, selectedChat, setSelectedChat, chat, setChat, buttonColor } =
    ChatState();

  const touchStartTimestamp = useRef(null);

  const toast = useToast();
  const formatTime = (value) => value ? new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(new Date(value)) : "";
  const messagePreview = (content = "") => {
    const decrypted = decryptMessage(content);
    return (decrypted || content).replace(/\*\*|\[\/?u\]|^- /gm, "");
  };

  const openChat = async (conversation) => {
    setSelectedChat(conversation);
    setChat((current) => current.map((item) => item._id === conversation._id ? { ...item, unreadCount: 0 } : item));
    if (conversation.unreadCount) {
      axios.put(`/api/messages/read/${conversation._id}`, {}, { headers: { Authorization: `Bearer ${user.token}` } }).catch(() => {});
    }
  };

  const fetchChats = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get("/api/chats/", config);
      setChat(data);
    } catch (error) {
      toast({
        title: "Error Occured",
        description: error.message,
        status: "error",
        duration: 3000,
        position: "bottom-left",
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    setLoggedUser(JSON.parse(localStorage.getItem("userInfo")));
    fetchChats();
  }, [fetchAgain]);

  //Long Press Functions ---starts

  let longPressTimeout;

  // const handleTouchStart = () => {
  //   longPressTimeout = setTimeout(() => {
  //     setShowOperations(true);
  //   }, 1000);
  // };

  // const handleTouchEnd = () => {
  //   setShowOperations(false);
  //   clearTimeout(longPressTimeout);
  // };

  const handleTouchStart = () => {
    touchStartTimestamp.current = Date.now();

    // Start a timeout after 1 second
    setTimeout(() => {
      const touchDuration = Date.now() - touchStartTimestamp.current;
      if (touchDuration >= 1000) {
        setShowOperations(true);
      }
    }, 1000);
  };

  const handleTouchEnd = () => {
    // Clear the timeout if the touch ends
    clearTimeout();
    touchStartTimestamp.current = null;

    // Always set showOperations to false when the touch ends
    setShowOperations(false);
  };

  //Long Press Functions ---ends
  const handleBack = () => {
    setSelectedChat("");
    setShowOperations(false);
    return true;
  };

  useEffect(() => {
    window.addEventListener("popstate", handleBack);
    window.addEventListener("backbutton", handleBack);
    // myElementRef.current.addEventListener("touchstart", handleTouchStart);
    // myElementRef.current.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("popstate", handleBack);
      window.removeEventListener("backbutton", handleBack);
      // myElementRef.current.removeEventListener("touchstart", handleTouchStart);
      // myElementRef.current.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  return (
    <Box
      display={{ base: selectedChat ? "none" : "flex", md: "flex" }}
      flexDir={"column"}
      flex={{ base: "1", md: "0 0 300px", lg: "0 0 320px" }}
      minW={{ base: "0", md: "280px" }}
      bg="white"
      borderRight="1px solid"
      borderColor="#E5E7EF"
      borderRadius={0}
      overflow="hidden"
    >
      <Box px={5} pt={5} pb={3}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
          <Box><Text fontSize="20px" fontWeight="700" letterSpacing="-0.02em">Chat</Text><Text fontSize="12px" color="#667085">Your conversations</Text></Box>
          <Box display="flex" gap={1}><NotificationSettings><IconButton aria-label="Notification settings" icon={<BellIcon />} size="sm" variant="ghost" /></NotificationSettings><GroupChatModal>
            <IconButton aria-label="Create group" icon={<AddIcon />} size="sm" colorScheme="brand" borderRadius="10px" />
          </GroupChatModal></Box>
        </Box>
        <InputGroup size="md">
          <InputLeftElement pointerEvents="none"><SearchIcon color="#94A3B8" /></InputLeftElement>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations"
            bg="#F8F9FC"
            border="1px solid #E5E7EF"
            borderRadius="10px"
            _focus={{ bg: "white", borderColor: "#2563EB", boxShadow: "0 0 0 1px #2563EB" }}
          />
        </InputGroup>
        <Box display="flex" gap={2} mt={3}>
          {[['all','All'],['unread','Unread'],['groups','Groups']].map(([value,label]) => <Button key={value} size="xs" variant="ghost" onClick={() => setActiveFilter(value)} bg={activeFilter === value ? '#DBEAFE' : 'transparent'} color={activeFilter === value ? '#2563EB' : '#667085'}>{label}</Button>)}
        </Box>
      </Box>

      {!chat ? (
        <Box
          display="flex"
          alignItems={"center"}
          justifyContent={"center"}
          h="100%"
        >
          <Text
            fontSize={"2xl"}
            pb={3}
            fontFamily={"Work Sans"}
            color={"white"}
          >
            Use Search Button to find friends
          </Text>
        </Box>
      ) : (
        <Box flex="1" minH="0" px={3} pb={3} overflow="hidden">
          {chat ? (
            <Stack overflowY="auto" spacing={1}>
              {chat
                .filter((cha) => {
                  if (activeFilter === "groups" && !cha.isGroupChat) return false;
                  if (activeFilter === "unread" && !cha.unreadCount) return false;
                  if (!searchQuery) return true;
                  const name = cha.isGroupChat ? cha.chatName : getSender(loggedUser, cha.users);
                  return name?.toLowerCase().includes(searchQuery.toLowerCase());
                })
                .map((cha) => (
                <Box
                  fontFamily={"Inter"}
                  onTouchStart={() => {
                    handleTouchStart();
                    setMenuOperation(cha);
                  }}
                  onTouchEnd={handleTouchEnd}
                  onClick={() => openChat(cha)}
                  cursor={"pointer"}
                  bg={selectedChat === cha ? "#DBEAFE" : "transparent"}
                  color="#0F172A"
                  px={3}
                  py={3}
                  borderRadius={"12px"}
                  borderLeft={selectedChat === cha ? "3px solid #2563EB" : "3px solid transparent"}
                  _hover={{ bg: selectedChat === cha ? "#DBEAFE" : "#F8F9FC" }}
                  key={cha._id}
                >
                  <Box display="flex" alignItems="center" gap={3}>
                    <Avatar
                      size="md"
                      cursor="pointer"
                      name={
                        !cha.isGroupChat
                          ? getSender(loggedUser, cha.users)
                          : cha.chatName
                      }
                      src={
                        !cha.isGroupChat
                          ? getImage(loggedUser, cha.users)
                          : cha.pic
                      }
                    />
                    <Box minW="0" flex="1">
                      <Box display="flex" justifyContent="space-between" gap={2}><Text fontSize="14px" fontWeight={cha.unreadCount ? "800" : "600"} noOfLines={1}>{!cha.isGroupChat ? getSender(loggedUser, cha.users) : cha.chatName}</Text><Text fontSize="11px" color={cha.unreadCount ? "#2563EB" : "#98A2B3"} whiteSpace="nowrap">{formatTime(cha.latestMessage?.createdAt)}</Text></Box>
                      {cha.latestMessage && (
                        <Box display="flex" alignItems="center" gap={2} mt={1}><Text flex="1" fontSize="12px" color={cha.unreadCount ? "#344054" : "#667085"} fontWeight={cha.unreadCount ? "700" : "400"} noOfLines={1}>
                          {messagePreview(cha.latestMessage.content).length > 50
                            ? `${messagePreview(cha.latestMessage.content).substring(0, 50)}…`
                            : messagePreview(cha.latestMessage.content)}
                        </Text>{cha.unreadCount > 0 && <Box minW="20px" h="20px" px="6px" borderRadius="full" bg="#DC2626" color="white" display="grid" placeItems="center" fontSize="11px" fontWeight="700">{cha.unreadCount > 99 ? '99+' : cha.unreadCount}</Box>}</Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              ))}
            </Stack>
          ) : (
            <ChatLoading />
          )}
        </Box>
      )}
    </Box>
  );
};

export default MyChats;
