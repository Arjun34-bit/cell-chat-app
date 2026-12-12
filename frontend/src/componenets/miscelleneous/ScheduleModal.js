import React, { useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  IconButton,
  useToast,
  Box,
  Textarea,
} from "@chakra-ui/react";
import { CalendarIcon } from "@chakra-ui/icons";
import { ChatState } from "../../Context/ChatProvider";
import axios from "axios";

const ScheduleModal = ({
  selectedChat,
  messages,
  setNewMessage,
  setMessages,
}) => {
  const [finalTime, setFinalTime] = useState("");
  const [mess, setMess] = useState("");
  const { user } = ChatState();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const toast = useToast();

  const handleSchedule = async () => {
    // if (!hour || !minute || !states) {
    //   toast({
    //     title: "Please Schedule your Time appropriatly",
    //     status: "error",
    //     duration: 2000,
    //     position: "bottom",
    //     isClosable: true,
    //   });
    //   return;
    // }
    if (!finalTime) {
      toast({
        title: "Please Schedule your Time appropriatly",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }
    if (!mess) {
      toast({
        title: "Message can't be blank",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }
    if (selectedChat.groupAdmin._id !== user._id) {
      toast({
        title: "Only Admin can Schedule Messages",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    } else {
      try {
        const config = {
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
        };

        setNewMessage("");
        toast({
          title: `Message Scheduled for ${finalTime}`,
          status: "success",
          duration: 2000,
          position: "bottom",
          isClosable: true,
        });
        onClose();
        const { data } = await axios.post(
          "/api/schedule/",
          { content: mess, chatId: selectedChat._id, timeCode: finalTime },
          config
        );
        setMessages([...messages, data]);
        return;
      } catch (error) {}
      toast({
        title: "Scheduling Failed",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }
  };

  return (
    <>
      <Button
        as={IconButton}
        aria-label="Options"
        icon={<CalendarIcon />}
        variant="ghost"
        borderRadius={"25px"}
        fontFamily={"Work Sans"}
        boxShadow="md"
        onClick={onOpen}
      ></Button>

      <Modal
        blockScrollOnMount={false}
        isOpen={isOpen}
        onClose={onClose}
        fontFamily={"work sans"}
      >
        <ModalOverlay bg="rgba(18,16,38,.58)" backdropFilter="blur(3px)" />
        <ModalContent borderRadius="18px" mx={4} boxShadow="0 24px 70px rgba(27,20,74,.24)">
          <ModalHeader fontSize="22px" pb={1}>Schedule message</ModalHeader>
          <ModalCloseButton />
          <ModalBody pt={3}>
            <Box p={3} border="1px solid #E5E7EF" borderRadius="10px" bg="#F8F9FC"><Text fontSize="12px" color="#667085">Conversation</Text><Text fontWeight="700">{selectedChat.chatName}</Text></Box>
            <FormControl id="schedule-time" isRequired mt={5}>
              <FormLabel>Delivery time <Text as="span" color="#DC2626">*</Text></FormLabel>
              <Input
                width={"100%"}
                type="time"
                value={finalTime}
                onChange={(e) => setFinalTime(e.target.value)}
              ></Input>
            </FormControl>
            <FormControl id="scheduled-message" isRequired mt={5}>
              <FormLabel>Message <Text as="span" color="#DC2626">*</Text></FormLabel>
              <Textarea
                placeholder="Write your message"
                value={mess}
                onChange={(e) => setMess(e.target.value)}
                minH="110px"
                resize="vertical"
              />
            </FormControl>
          </ModalBody>

          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button
              bg="#2563EB" color="white" _hover={{ bg: "#1D4ED8" }}
              onClick={handleSchedule}
            >
              Schedule message
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ScheduleModal;
