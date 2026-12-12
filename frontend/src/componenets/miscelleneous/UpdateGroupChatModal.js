import { ViewIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  FormControl,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  Avatar,
  Badge,
  Divider,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import React, { Suspense, lazy, useState } from "react";
import { ChatState } from "../../Context/ChatProvider";
import axios from "axios";
const UserListItem = lazy(() => import("../UserAvatar/UserListItem"));

const UpdateGroupChatModal = ({ fetchAgain, setFetchAgain, fetchMessages }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [groupChatName, setGroupChatName] = useState();
  const [searchResults, setSearchResults] = useState([]);
  const [renameLoading, setRenameLoading] = useState(false);
  const [loading, setLoading] = useState();

  const { selectedChat, setSelectedChat, user } = ChatState();

  const toast = useToast();

  const handleRemove = async (rmuser) => {
    console.log(selectedChat);
    if (selectedChat.groupAdmin._id !== user._id && rmuser._id !== user._id) {
      toast({
        title: "Only Admins can remove Members",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }
    setLoading(true);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.put(
        "/api/chats/groupremove",
        { chatId: selectedChat._id, userId: rmuser._id },
        config
      );

      toast({
        title: "Member removed",
        status: "success",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      rmuser._id === user.id ? setSelectedChat() : setSelectedChat(data);
      setFetchAgain(!fetchAgain);
      fetchMessages();
      setLoading(false);
      return;
    } catch (error) {
      toast({
        title: "Member Removal Failed",
        status: "error",
        description: error.message,
        position: "bottom",
        isClosable: true,
        duration: 3000,
      });
      setLoading(false);
      return;
    }
  };

  const handleRename = async () => {
    if (!groupChatName) {
      return;
    }

    try {
      setRenameLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.put(
        "/api/chats/rename",
        {
          chatId: selectedChat._id,
          chatName: groupChatName,
        },
        config
      );

      toast({
        title: "Group Name Updated",
        status: "success",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      setSelectedChat(data);
      setFetchAgain(!fetchAgain);
      setRenameLoading(false);
      return;
    } catch (error) {
      toast({
        title: "Chat Name Updation Failed",
        description: error.response,
        status: "error",
        duration: 3000,
        position: "bottom",
        isClosable: true,
      });
      setRenameLoading(false);
    }
    setGroupChatName("");
  };

  const handleSearch = async (query) => {
    if (!query) {
      return;
    }
    try {
      setLoading(true);

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(`/api/users?search=${encodeURIComponent(query)}`, config);
      setSearchResults(data);
      setLoading(false);
    } catch (error) {
      toast({
        title: "User Not Found",
        status: "error",
        description: error.response.data.message,
        position: "bottom",
        isClosable: true,
        duration: 3000,
      });
      setLoading(false);
      return;
    }
  };

  const handleAdd = async (addUser) => {
    //groupAdmin is missing in selectedChat()
    if (selectedChat.users.find((u) => u._id === addUser._id)) {
      toast({
        title: "User already in the Group",
        status: "info",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }

    if (selectedChat.groupAdmin._id !== user._id) {
      toast({
        title: "Only Admins can add Members",
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.put(
        "/api/chats/groupadd",
        {
          chatId: selectedChat._id,
          userId: addUser._id,
        },
        config
      );
      toast({
        title: "Member Added",
        status: "success",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      setSelectedChat(data);
      setFetchAgain(!fetchAgain);
      setLoading(false);
      return;
    } catch (error) {
      toast({
        title: "Member addition failed",
        description: error.message,
        status: "error",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      setLoading(false);
      return;
    }
  };

  return (
    <>
      <IconButton aria-label="Conversation details"
        display={{ base: "flex" }}
        icon={<ViewIcon />}
        onClick={onOpen}
      />

      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay bg="rgba(18,16,38,.58)" backdropFilter="blur(3px)" />
        <ModalContent borderRadius="18px" mx={4} overflow="hidden" boxShadow="0 24px 70px rgba(27,20,74,.24)">
          <Box bg="#2563EB" h="82px" />
          <ModalHeader pt={0} px={6} display="flex" alignItems="flex-end" gap={3}>
            <Avatar mt="-30px" size="lg" name={selectedChat.chatName} src={selectedChat.pic} border="4px solid white" />
            <Box pb={1}><Text fontSize="22px">{selectedChat.chatName}</Text><Text fontSize="13px" color="#667085" fontWeight="400">{selectedChat.users.length} members</Text></Box>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody px={6} pb={2}>
            <Text fontWeight="700" mb={3}>Members</Text>
            <Box w="100%" display="flex" flexDir="column" gap={1} mb={5} maxH="190px" overflowY="auto">
              {selectedChat.users.map((u) => (
                <Suspense key={u._id}>
                  <Box display="flex" alignItems="center" gap={3} py={2} px={2} borderRadius="10px" _hover={{ bg: "#F8F9FC" }}><Avatar size="sm" name={u.name} src={u.pic} /><Box flex="1" minW="0"><Text fontWeight="600" noOfLines={1}>{u.name}</Text><Text fontSize="12px" color="#667085" noOfLines={1}>{u.email}</Text></Box>{selectedChat.groupAdmin?._id === u._id && <Badge bg="#F0ECFF" color="#5B31D2">Admin</Badge>}{(selectedChat.groupAdmin?._id === user._id || u._id === user._id) && <Button size="xs" variant="ghost" color="#DC2626" onClick={() => handleRemove(u)}>{u._id === user._id ? "Leave" : "Remove"}</Button>}</Box>
                </Suspense>
              ))}
            </Box>
            <Divider mb={5} />
            <Text fontWeight="700" mb={3}>Manage conversation</Text>
            <FormControl display="flex" gap={2}>
              <Input
                placeholder="Update group name"
                mb={3}
                value={groupChatName}
                onChange={(e) => setGroupChatName(e.target.value)}
              />
              <Button
                variant={"solid"}
                bg="#2563EB" color="white" _hover={{ bg: "#1D4ED8" }}
                isLoading={renameLoading}
                onClick={handleRename}
              >
                Update
              </Button>
            </FormControl>
            <FormControl>
              <Input
                placeholder="Search people to add"
                mb={3}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </FormControl>
            {loading ? (
              <Text fontSize="13px" color="#667085" py={2}>Processing…</Text>
            ) : (
              searchResults
                ?.slice(0, 4)
                .map((user) => (
                  <UserListItem
                    key={user._id}
                    user={user}
                    handleFunction={() => handleAdd(user)}
                  />
                ))
            )}
          </ModalBody>

          <ModalFooter px={6} pb={6} justifyContent="space-between">
            <Button variant="ghost" color="#DC2626" onClick={() => handleRemove(user)}>Leave group</Button>
            <Button variant="outline" onClick={onClose}>Done</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default UpdateGroupChatModal;
