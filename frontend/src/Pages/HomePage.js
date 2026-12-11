import React from "react";
import { Box, Text, Tabs, Tab, TabPanels, TabPanel, TabList } from "@chakra-ui/react";
import SignUp from "../componenets/Authentication/SignUp";
import Login from "../componenets/Authentication/Login";
import { useEffect } from "react";
import cellchat from "../Images/cellchat.jpg";
import { ChatIcon } from "@chakra-ui/icons";
import { ChatState } from "../Context/ChatProvider";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const { loggedIn, setLoggedIn } = ChatState();

  const navigate = useNavigate();
  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    if (userInfo) {
      setLoggedIn(true);
      navigate("chats");
    }
  });

  return (
    <Box minH="100vh" w="100%" display="grid" gridTemplateColumns={{ base: "1fr", lg: "1fr 1fr" }} bg="#F8FAFC">
      <Box
        display={{ base: "none", lg: "flex" }}
        flexDir="column"
        justifyContent="space-between"
        p={{ lg: 12, xl: 16 }}
        color="white"
        bg="linear-gradient(145deg,#1E1B4B 0%,#4338CA 58%,#6366F1 100%)"
        position="relative"
        overflow="hidden"
      >
        <Box>
          <Text fontSize="28px" fontWeight="800" letterSpacing="-0.03em">Cell-Chat</Text>
        </Box>
        <Box position="relative" zIndex={1} maxW="520px">
          <Text fontSize={{ lg: "48px", xl: "56px" }} lineHeight="1.05" fontWeight="800" letterSpacing="-0.04em">
            Connect. Chat. Collaborate.
          </Text>
          <Text mt={5} fontSize="17px" lineHeight="1.7" color="#E0E7FF">
            A focused workspace for secure conversations, team updates, and effortless collaboration.
          </Text>
        </Box>
        <Box h="90px" />
        <Box position="absolute" w="420px" h="420px" borderRadius="full" border="1px solid rgba(255,255,255,.16)" right="-180px" bottom="-130px" />
        <Box position="absolute" w="280px" h="280px" borderRadius="full" border="1px solid rgba(255,255,255,.12)" right="-50px" bottom="-20px" />
      </Box>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        p={{ base: 5, md: 10 }}
        minH="100vh"
      >
        <Box w="100%" maxW="480px" bg="white" border="1px solid #E2E8F0" borderRadius="18px" boxShadow="0 18px 50px rgba(15,23,42,.08)" p={{ base: 5, md: 8 }}>
          <Box display={{ lg: "none" }} mb={6}>
            <Text fontSize="24px" fontWeight="800" color="#1E1B4B">Cell-Chat</Text>
          </Box>
          <Tabs variant="unstyled">
            <TabList mb={6} bg="#F1F5F9" p={1} borderRadius="10px">
              <Tab flex="1" borderRadius="8px" color="#64748B" fontWeight="600" _selected={{ color: "#4338CA", bg: "white", boxShadow: "sm" }}>Login</Tab>
              <Tab flex="1" borderRadius="8px" color="#64748B" fontWeight="600" _selected={{ color: "#4338CA", bg: "white", boxShadow: "sm" }}>Sign up</Tab>
            </TabList>
            <TabPanels>
              <TabPanel p={0}><Login /></TabPanel>
              <TabPanel p={0}><SignUp /></TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </Box>
    </Box>
  );
};

export default HomePage;
