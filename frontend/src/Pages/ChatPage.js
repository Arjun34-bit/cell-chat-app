import React, { useState } from "react";
import { ChatState } from "../Context/ChatProvider";
import { Avatar, Box, IconButton, Text, Tooltip } from "@chakra-ui/react";
import { BellIcon, SettingsIcon } from "@chakra-ui/icons";
import { BsChatDots, BsPeople, BsFolder2, BsPerson } from "react-icons/bs";
import MyChats from "../componenets/MyChats";
import ChatBox from "../componenets/ChatBox";
import SideDrawer from "../componenets/miscelleneous/SideDrawer";
import ProfileModal from "../componenets/miscelleneous/ProfileModal";
import Settings from "../componenets/miscelleneous/Settings";

const ChatPage = () => {
  const { user } = ChatState();
  const [fetchAgain, setFetchAgain] = useState(false);
  const navItems = [
    { label: "Chats", icon: BsChatDots, active: true },
    { label: "Groups", icon: BsPeople },
    { label: "Files", icon: BsFolder2 },
  ];

  return (
    <Box w="100%" h="100vh" display="flex" bg="#F8FAFC" overflow="hidden">
      {user && (
        <Box
          as="nav"
          w={{ base: "64px", md: "76px" }}
          flexShrink={0}
          bg="#1E1B4B"
          color="white"
          display="flex"
          flexDir="column"
          alignItems="center"
          py={4}
          zIndex={3}
        >
          <Box
            w="42px"
            h="42px"
            borderRadius="12px"
            bg="#4338CA"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={8}
            fontWeight="800"
            fontSize="18px"
          >
            C
          </Box>
          <Box display="flex" flexDir="column" gap={2} alignItems="center">
            {navItems.map((item) => (
              <Tooltip key={item.label} label={item.label} placement="right" hasArrow>
                <IconButton
                  aria-label={item.label}
                  icon={<item.icon size={20} />}
                  variant="ghost"
                  color="white"
                  w="48px"
                  h="48px"
                  borderRadius="12px"
                  bg={item.active ? "rgba(99,102,241,.35)" : "transparent"}
                  borderLeft={item.active ? "3px solid #A5B4FC" : "3px solid transparent"}
                  _hover={{ bg: "rgba(99,102,241,.28)", color: "white" }}
                />
              </Tooltip>
            ))}
          </Box>
          <Box mt="auto" display="flex" flexDir="column" gap={2} alignItems="center">
            <Settings>
              <Tooltip label="Settings" placement="right" hasArrow>
                <IconButton
                  aria-label="Settings"
                  icon={<SettingsIcon />}
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "rgba(99,102,241,.28)" }}
                />
              </Tooltip>
            </Settings>
            <ProfileModal user={user}>
              <Box position="relative" cursor="pointer">
                <Avatar size="sm" name={user.name} src={user.pic} />
                <Box
                  position="absolute"
                  right="-1px"
                  bottom="-1px"
                  w="10px"
                  h="10px"
                  borderRadius="full"
                  bg="#22C55E"
                  border="2px solid #1E1B4B"
                />
              </Box>
            </ProfileModal>
          </Box>
        </Box>
      )}

      <Box
        display="flex"
        flex="1"
        minW="0"
        h="100vh"
        p={{ base: 0, md: "12px" }}
        gap={{ base: 0, md: "12px" }}
      >
        {user && <SideDrawer fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
        {user && (
          <MyChats fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
        )}
        {user && (
          <ChatBox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
        )}
      </Box>
    </Box>
  );
};

export default ChatPage;
