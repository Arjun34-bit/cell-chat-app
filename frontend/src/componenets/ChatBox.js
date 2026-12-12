import React, { useEffect, useState } from "react";
import { ChatState } from "../Context/ChatProvider";
import { Box, useToast } from "@chakra-ui/react";
import axios from "axios";
import SingleChat from "./SingleChat";

const ChatBox = ({ fetchAgain, setFetchAgain }) => {
  const { selectedChat } = ChatState();

  return (
    <Box
      display={{ base: selectedChat ? "flex" : "none", md: "flex" }}
      flexDir="column"
      bg="white"
      flex="1"
      minW="0"
      h="100%"
      borderRadius={0}
      border="1px solid"
      borderColor="#E5E7EF"
      overflow="hidden"
      color="#0F172A"
    >
      <SingleChat fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />
    </Box>
  );
};

export default ChatBox;
