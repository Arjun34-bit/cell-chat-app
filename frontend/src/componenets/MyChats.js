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

const MyChats = ({ setFetchAgain, fetchAgain, online }) => {
  // window.location.reload(false);
  const [loggedUser, setLoggedUser] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [menuOperation, setMenuOperation] = useState();
  const [socketConnected, setSocketConnected] = useState(false);

  const [showOperations, setShowOperations] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, selectedChat, setSelectedChat, chat, setChat, buttonColor } =
    ChatState();

  const touchStartTimestamp = useRef(null);

  const toast = useToast();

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
      flex={{ base: "1", md: "0 0 300px", lg: "0 0 330px" }}
      minW={{ base: "0", md: "280px" }}
      bg="white"
      borderRight="1px solid"
      borderColor="#E2E8F0"
      borderRadius={{ base: 0, md: "16px 0 0 16px" }}
      overflow="hidden"
    >
      <Box px={5} pt={5} pb={3}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
          <Text fontSize="22px" fontWeight="700" letterSpacing="-0.02em">Messages</Text>
          <GroupChatModal>
            <IconButton aria-label="Create group" icon={<AddIcon />} size="sm" colorScheme="brand" borderRadius="10px" />
          </GroupChatModal>
        </Box>
        <InputGroup size="md">
          <InputLeftElement pointerEvents="none"><SearchIcon color="#94A3B8" /></InputLeftElement>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations"
            bg="#F8FAFC"
            border="1px solid #E2E8F0"
            borderRadius="10px"
            _focus={{ bg: "white", borderColor: "#6366F1", boxShadow: "0 0 0 1px #6366F1" }}
          />
        </InputGroup>
        <Box display="flex" gap={2} mt={3}>
          <Text px={3} py={1} borderRadius="8px" bg="#EEF2FF" color="#4338CA" fontSize="13px" fontWeight="600">All</Text>
          <Text px={3} py={1} borderRadius="8px" color="#64748B" fontSize="13px" fontWeight="600">Unread</Text>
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
                  onClick={() => {
                    setSelectedChat(cha);
                  }}
                  cursor={"pointer"}
                  bg={selectedChat === cha ? "#EEF2FF" : "transparent"}
                  color="#0F172A"
                  px={3}
                  py={3}
                  borderRadius={"12px"}
                  borderLeft={selectedChat === cha ? "3px solid #6366F1" : "3px solid transparent"}
                  _hover={{ bg: selectedChat === cha ? "#EEF2FF" : "#F8FAFC" }}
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
                      <Text fontSize="14px" fontWeight="700" noOfLines={1}>
                        {!cha.isGroupChat ? getSender(loggedUser, cha.users) : cha.chatName}
                      </Text>
                      {cha.latestMessage && (
                        <Text fontSize="12px" color="#64748B" noOfLines={1} mt={1}>
                          {cha.latestMessage.content.length > 50
                            ? decryptMessage(cha.latestMessage.content.substring(0, 51) + "...")
                            : decryptMessage(cha.latestMessage.content)}
                        </Text>
                      )}
                    </Box>
                  </Box>
                  {!cha.isGroupChat ? (
                    <span color="black">{online ? "Online" : ""}</span>
                  ) : (
                    ""
                  )}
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
