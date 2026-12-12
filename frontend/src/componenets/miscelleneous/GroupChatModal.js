import {
  Box,
  Button,
  FormControl,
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
  FormLabel,
  Divider,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import React, { Suspense, lazy, useState } from "react";
import { ChatState } from "../../Context/ChatProvider";
import axios from "axios";
const UserListItem = lazy(() => import("../UserAvatar/UserListItem"));

const GroupChatModal = ({ children }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [groupChatName, setGroupChatName] = useState();
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState();
  const [search, setSearch] = useState();
  const [searchResults, setSearchResults] = useState([]);

  const toast = useToast();

  const { user, chat, setChat } = ChatState();

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query) {
      setSearchResults([]);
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
  const handleSubmit = async () => {
    if (!groupChatName?.trim() || selectedUsers.length < 2) {
      toast({
        title: "Add a group name and at least 2 people",
        status: "warning",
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

      const { data } = await axios.post(
        "/api/chats/group",
        {
          name: groupChatName.trim(),
          users: JSON.stringify(selectedUsers.map((m) => m._id)),
        },
        config
      );

      setChat([data, ...chat]);
      setLoading(false);
      onClose();
      toast({
        title: "Group Created",
        status: "success",
        position: "bottom",
        duration: 2000,
        isClosable: true,
      });
      return;
    } catch (error) {
      toast({
        title: "Group Creation Failed",
        description: error.response.data.message,
        status: "error",
        position: "bottom",
        duration: 2000,
        isClosable: true,
      });
      setLoading(false);
      return;
    }
  };
  const handleGroup = (addUser) => {
    if (selectedUsers.includes(addUser)) {
      toast({
        title: "User already Added",
        duration: 2000,
        position: "bottom",
        isClosable: true,
      });
      return;
    }
    setSelectedUsers([...selectedUsers, addUser]);
  };

  const handleDelete = (delUser) => {
    setSelectedUsers(selectedUsers.filter((sel) => sel._id !== delUser._id));
  };

  return (
    <>
      <span onClick={onOpen}>{children}</span>

      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay bg="rgba(18,16,38,.58)" backdropFilter="blur(3px)" />
        <ModalContent borderRadius="18px" mx={4} overflow="hidden" boxShadow="0 24px 70px rgba(27,20,74,.24)">
          <Box h="76px" bg="#2563EB" />
          <ModalHeader px={{ base: 5, md: 7 }} pt={5} pb={2}>
            <Text fontSize="23px" fontWeight="750">Create a group</Text>
            <Text mt={1} fontSize="13px" color="#667085" fontWeight="400">Bring people together in a shared conversation.</Text>
          </ModalHeader>
          <ModalCloseButton color="white" top={4} right={4} />
          <ModalBody px={{ base: 5, md: 7 }} py={4}>
            <FormControl isRequired>
              <FormLabel fontSize="13px">Group name</FormLabel>
              <Input
                placeholder="e.g. Product launch"
                h="46px"
                borderColor="#D8DDEA"
                onChange={(e) => setGroupChatName(e.target.value)}
              />
            </FormControl>
            <FormControl mt={5}>
              <FormLabel fontSize="13px">Add people</FormLabel>
              <Input
                value={search || ""}
                placeholder="Search by name or contact number"
                h="46px"
                borderColor="#D8DDEA"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </FormControl>
            {selectedUsers.length > 0 && <Box mt={4}><Box display="flex" justifyContent="space-between" alignItems="center" mb={2}><Text fontSize="13px" fontWeight="700">Selected members</Text><Badge bg="#F0ECFF" color="#5B31D2" borderRadius="full">{selectedUsers.length}</Badge></Box><Box display="flex" flexDir="column" gap={1} maxH="150px" overflowY="auto">{selectedUsers.map((member) => <Box key={member._id} display="flex" alignItems="center" gap={3} p={2} borderRadius="10px" bg="#F8F9FC"><Avatar size="sm" name={member.name} src={member.pic} /><Box flex="1" minW="0"><Text fontSize="14px" fontWeight="650" noOfLines={1}>{member.name}</Text><Text fontSize="12px" color="#667085" noOfLines={1}>{member.email}</Text></Box><Button size="xs" variant="ghost" color="#DC2626" onClick={() => handleDelete(member)}>Remove</Button></Box>)}</Box></Box>}
            <Divider my={4} />
            {loading ? (
              <Text color="#667085" fontSize="13px" textAlign="center" py={4}>Searching…</Text>
            ) : (
              searchResults
                .filter((result) => !selectedUsers.some((member) => member._id === result._id))
                .slice(0, 5)
                .map((user) => (
                  <UserListItem
                    key={user._id}
                    user={user}
                    handleFunction={() => handleGroup(user)}
                  />
                ))
            )}
          </ModalBody>

          <ModalFooter px={{ base: 5, md: 7 }} pb={6} gap={3}>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button bg="#2563EB" color="white" _hover={{ bg: "#1D4ED8" }} onClick={handleSubmit} isLoading={loading} isDisabled={!groupChatName?.trim() || selectedUsers.length < 2}>
              Create group
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default GroupChatModal;
