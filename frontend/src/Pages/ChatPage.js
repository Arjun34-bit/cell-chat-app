import React, { useState } from "react";
import { Box, IconButton, Tooltip, useToast } from "@chakra-ui/react";
import { SettingsIcon } from "@chakra-ui/icons";
import { BsBookmark, BsCalendar3, BsChatDots, BsFolder2, BsPeople, BsLightningCharge } from "react-icons/bs";
import { ChatState } from "../Context/ChatProvider";
import MyChats from "../componenets/MyChats";
import ChatBox from "../componenets/ChatBox";
import SideDrawer from "../componenets/miscelleneous/SideDrawer";
import Settings from "../componenets/miscelleneous/Settings";
import { FEATURES, featureLabel } from "../config/features";

const ChatPage = () => {
  const { user } = ChatState();
  const [fetchAgain, setFetchAgain] = useState(false);
  const toast = useToast();
  const navItems = [
    { label: "Activity", icon: BsLightningCharge, key: "activity" },
    { label: "Chat", icon: BsChatDots, key: "chat", active: true },
    { label: "Teams", icon: BsPeople, key: "teams" },
    { label: "Calendar", icon: BsCalendar3, key: "calendar" },
    { label: "Files", icon: BsFolder2, key: "files" },
    { label: "Saved", icon: BsBookmark, key: "saved" },
  ];

  const showUnavailable = (item) => {
    if (item.active) return;
    toast({ title: item.label, description: `${featureLabel(FEATURES[item.key])}.`, status: "info", duration: 2200, position: "bottom-left" });
  };

  return (
    <Box w="100%" h="100dvh" bg="#F8F9FC" overflow="hidden">
      {user && <SideDrawer fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
      {user && (
        <Box as="nav" aria-label="Primary navigation" position="fixed" left="0" bottom="0" top={{ base: "auto", md: "56px" }} w={{ base: "100%", md: "72px" }} h={{ base: "58px", md: "auto" }} bg="#172554" color="white" display="flex" flexDir={{ base: "row", md: "column" }} alignItems="center" justifyContent={{ base: "space-around", md: "flex-start" }} py={{ base: 1, md: 3 }} zIndex={20}>
          <Box display="flex" flexDir={{ base: "row", md: "column" }} alignItems="center" justifyContent="space-around" w="100%" gap={{ base: 0, md: 1 }}>
            {navItems.map((item) => (
              <Tooltip key={item.key} label={item.active ? item.label : `${item.label} · ${featureLabel(FEATURES[item.key])}`} placement="right" hasArrow>
                <IconButton aria-label={item.label} icon={<item.icon size={19} />} onClick={() => showUnavailable(item)} variant="ghost" color="white" w={{ base: "44px", md: "58px" }} h={{ base: "48px", md: "52px" }} borderRadius="8px" bg={item.active ? "rgba(81,67,205,.55)" : "transparent"} borderLeft={{ base: "none", md: item.active ? "3px solid #B8B0FF" : "3px solid transparent" }} borderTop={{ base: item.active ? "3px solid #B8B0FF" : "3px solid transparent", md: "none" }} _hover={{ bg: "rgba(81,67,205,.35)" }} />
              </Tooltip>
            ))}
          </Box>
          <Box mt="auto" display={{ base: "none", md: "block" }}><Settings><IconButton aria-label="Settings" icon={<SettingsIcon />} variant="ghost" color="white" _hover={{ bg: "rgba(81,67,205,.35)" }} /></Settings></Box>
        </Box>
      )}
      <Box display="flex" ml={{ base: 0, md: "72px" }} mt="56px" h={{ base: "calc(100dvh - 114px)", md: "calc(100dvh - 56px)" }} minW="0">
        {user && <MyChats fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
        {user && <ChatBox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
      </Box>
    </Box>
  );
};

export default ChatPage;
