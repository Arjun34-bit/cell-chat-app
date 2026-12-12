import { Avatar, Badge, Box, Button, IconButton, Input, InputGroup, InputLeftElement, Menu, MenuButton, MenuDivider, MenuItem, MenuList, Popover, PopoverBody, PopoverContent, PopoverHeader, PopoverTrigger, Spinner, Text, useDisclosure, useToast } from "@chakra-ui/react";
import { BellIcon, ChevronDownIcon, SearchIcon } from "@chakra-ui/icons";
import React, { lazy, Suspense, useEffect, useState } from "react";
import { ChatState } from "../../Context/ChatProvider";
import { useNavigate } from "react-router-dom";
import { BsQuestionCircle } from "react-icons/bs";
import axios from "axios";
import ChatLoading from "../ChatLoading";
import { getSender } from "../../config/ChatLogics";
import QRScanner from "./QRScanner";
import Settings from "./Settings";
import NotificationSettings from "./NotificationSettings";
import { BsBell, BsBoxArrowRight, BsPerson, BsQrCodeScan, BsShare } from "react-icons/bs";
const ProfileModal = lazy(() => import("./ProfileModal"));
const UserListItem = lazy(() => import("../UserAvatar/UserListItem"));

const SideDrawer = () => {
  const [search, setSearch] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { user, setSelectedChat, chat, setChat, notification, setNotification, setLoggedIn } = ChatState();

  const logoutHandler = () => { localStorage.removeItem("userInfo"); setSelectedChat(""); setLoggedIn(false); navigate("/"); };

  const handleSearch = async () => {
    if (!search.trim()) return;
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/users?search=${encodeURIComponent(search.trim())}`, { headers: { Authorization: `Bearer ${user.token}` } });
      setSearchResult(data);
    } catch (error) {
      toast({ title: "Could not search users", description: error.response?.data?.message || error.message, status: "error", duration: 3000, isClosable: true });
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isOpen || search.trim().length < 2) { setSearchResult([]); return; }
    const timer = setTimeout(handleSearch, 350);
    return () => clearTimeout(timer);
  }, [search, isOpen]);

  const accessChat = async (userId) => {
    try {
      setLoadingChat(true);
      const { data } = await axios.post("/api/chats", { userId }, { headers: { "Content-type": "application/json", Authorization: `Bearer ${user.token}` } });
      if (!chat.find((item) => item._id === data._id)) setChat([data, ...chat]);
      setSelectedChat(data); onClose();
    } catch (error) {
      toast({ title: "Could not start conversation", description: error.response?.data?.message || error.message, status: "error", duration: 3000 });
    } finally { setLoadingChat(false); }
  };

  return (
    <>
      <Box as="header" position="fixed" inset="0 0 auto 0" h="56px" zIndex={30} bg="#172554" color="white" display="grid" gridTemplateColumns={{ base: "auto 1fr auto", md: "240px minmax(240px, 620px) 1fr" }} alignItems="center" gap={4} px={{ base: 3, md: 5 }}>
        <Box display="flex" alignItems="center" gap={2}><Box w="30px" h="30px" display="grid" placeItems="center" bg="#2563EB" borderRadius="8px" fontWeight="800">C</Box><Text fontWeight="700" display={{ base: "none", sm: "block" }}>Cell-Chat</Text></Box>
        <Popover isOpen={isOpen} onOpen={onOpen} onClose={onClose} placement="bottom-start" matchWidth closeOnBlur>
          <PopoverTrigger>
            <Button variant="unstyled" w="100%" h="36px" px={3} bg="rgba(255,255,255,.1)" border="1px solid rgba(255,255,255,.14)" color="white" borderRadius="8px" display="flex" alignItems="center" fontWeight="400" _hover={{ bg: "rgba(255,255,255,.16)" }} aria-label="Search people">
              <Box display="flex" alignItems="center" gap={2}><SearchIcon /><Text fontSize="14px" color="#D7D4E8" noOfLines={1}>Search people</Text></Box>
            </Button>
          </PopoverTrigger>
          <PopoverContent mt={2} w={{ base: "calc(100vw - 24px)", md: searchResult.length > 3 ? "720px" : "620px" }} maxW="calc(100vw - 24px)" maxH="min(560px, calc(100vh - 80px))" color="#1D2433" border="1px solid #E5E7EF" borderRadius="14px" boxShadow="0 18px 55px rgba(22,16,54,.22)" overflow="hidden">
            <PopoverHeader px={4} py={3} borderBottom="1px solid #E5E7EF"><Text fontWeight="700">Search people</Text><Text fontSize="12px" color="#667085" mt={0.5}>Start a direct conversation.</Text></PopoverHeader>
            <PopoverBody p={4} overflowY="auto"><InputGroup><InputLeftElement><SearchIcon color="#667085" /></InputLeftElement><Input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} placeholder="Search by name or contact number" /></InputGroup><Box mt={3}>{loading ? <ChatLoading /> : search.trim().length < 2 ? <Text color="#667085" textAlign="center" py={5}>Type at least 2 characters to search.</Text> : !searchResult.length ? <Text color="#667085" textAlign="center" py={5}>No people found.</Text> : searchResult.map((result) => <Suspense key={result._id}><UserListItem user={result} handleFunction={() => accessChat(result._id)} /></Suspense>)}</Box>{loadingChat && <Spinner display="block" mx="auto" mt={3} color="#2563EB" />}</PopoverBody>
          </PopoverContent>
        </Popover>
        <Box display="flex" justifyContent="flex-end" alignItems="center" gap={1}>
          <IconButton aria-label="Help" icon={<BsQuestionCircle />} variant="ghost" color="white" display={{ base: "none", sm: "flex" }} _hover={{ bg: "rgba(255,255,255,.12)" }} onClick={() => toast({ title: "Help centre", description: "Help resources are coming soon.", status: "info" })} />
          <Menu><MenuButton as={IconButton} aria-label={`Notifications, ${notification.length} unread`} icon={<Box position="relative"><BellIcon boxSize={5} />{notification.length > 0 && <Badge position="absolute" top="-9px" right="-11px" bg="#DC2626" color="white" borderRadius="full" fontSize="10px">{notification.length}</Badge>}</Box>} variant="ghost" color="white" _hover={{ bg: "rgba(255,255,255,.12)" }} /><MenuList color="#1D2433" minW="300px"><Text px={4} py={2} fontWeight="700">Notifications</Text><MenuDivider />{!notification.length && <Text px={4} py={5} color="#667085" fontSize="14px">You’re all caught up.</Text>}{notification.map((item) => <MenuItem key={item._id} onClick={() => { setSelectedChat(item.chat); setNotification(notification.filter((n) => n !== item)); }}>{item.chat.isGroupChat ? `New message in ${item.chat.chatName}` : `New message from ${getSender(user, item.chat.users)}`}</MenuItem>)}</MenuList></Menu>
          <Menu>
            <MenuButton as={Button} variant="ghost" color="white" px={2} rightIcon={<ChevronDownIcon />} _hover={{ bg: "rgba(255,255,255,.12)" }}><Avatar size="sm" name={user.name} src={user.pic} /></MenuButton>
            <MenuList color="#1D2433" minW="280px" borderRadius="12px" p={2} boxShadow="0 16px 40px rgba(29,20,66,.18)">
              <Box px={3} py={3} display="flex" gap={3} alignItems="center"><Avatar size="md" name={user.name} src={user.pic} /><Box minW="0"><Text fontWeight="700" noOfLines={1}>{user.name}</Text><Text color="#667085" fontSize="12px" noOfLines={1}>{user.email}</Text><Text mt={1} fontSize="12px" color="#22A06B">Signed in</Text></Box></Box>
              <MenuDivider />
              <Suspense><ProfileModal user={user}><MenuItem icon={<BsPerson />} borderRadius="8px" py={2.5}>My profile</MenuItem></ProfileModal></Suspense>
              <QRScanner><MenuItem icon={<BsQrCodeScan />} borderRadius="8px" py={2.5}>Scan & chat</MenuItem></QRScanner>
              <NotificationSettings><MenuItem icon={<BsBell />} borderRadius="8px" py={2.5}>Notifications</MenuItem></NotificationSettings>
              <Settings><MenuItem icon={<BsShare />} borderRadius="8px" py={2.5}>Share Cell-Chat</MenuItem></Settings>
              <MenuDivider />
              <MenuItem icon={<BsBoxArrowRight />} borderRadius="8px" py={2.5} color="#DC2626" onClick={logoutHandler}>Log out</MenuItem>
            </MenuList>
          </Menu>
        </Box>
      </Box>
    </>
  );
};

export default SideDrawer;
