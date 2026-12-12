import { ViewIcon } from "@chakra-ui/icons";
import { Avatar, Badge, Box, Button, Divider, IconButton, Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Text, useDisclosure } from "@chakra-ui/react";
import React, { useState } from "react";
import QRCode from "qrcode.react";
import { BsEnvelope, BsPhone, BsQrCode } from "react-icons/bs";

const ProfileModal = ({ user, children }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [showQr, setShowQr] = useState(false);
  const qrValue = JSON.stringify(user?._id || "");

  return (
    <>
      {children ? <span onClick={onOpen}>{children}</span> : <IconButton aria-label="View profile" icon={<ViewIcon />} onClick={onOpen} />}
      <Modal size="lg" isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay bg="rgba(18,16,38,.58)" backdropFilter="blur(3px)" />
        <ModalContent borderRadius="18px" overflow="hidden" mx={4} boxShadow="0 24px 70px rgba(27,20,74,.24)">
          <Box h="108px" bg="#2563EB" />
          <ModalCloseButton color="white" top={4} right={4} />
          <ModalHeader pt={0} px={{ base: 5, md: 8 }}>
            <Avatar size="xl" name={user?.name} src={user?.pic} mt="-52px" border="5px solid white" bg="#7C3AED" />
            <Text mt={3} fontSize="24px" color="#1D2433">{user?.name}</Text>
            <Badge mt={2} px={2.5} py={1} borderRadius="full" bg="#DBEAFE" color="#1D4ED8" textTransform="none">Cell-Chat profile</Badge>
          </ModalHeader>
          <ModalBody px={{ base: 5, md: 8 }} pb={8}>
            {showQr ? (
              <Box border="1px solid #E5E7EF" borderRadius="14px" p={6} textAlign="center" bg="#FAFAFC">
                <Box display="inline-flex" p={3} bg="white" borderRadius="12px" boxShadow="0 4px 18px rgba(29,36,51,.08)"><QRCode value={qrValue} size={176} /></Box>
                <Text mt={4} fontWeight="700">Scan to start a conversation</Text>
                <Text mt={1} fontSize="13px" color="#667085">The code contains only this profile’s internal user identifier.</Text>
              </Box>
            ) : (
              <Box border="1px solid #E5E7EF" borderRadius="14px" overflow="hidden">
                <Box display="flex" gap={3} alignItems="center" p={4}><Box color="#2563EB"><BsEnvelope /></Box><Box minW="0"><Text fontSize="12px" color="#667085">Email address</Text><Text fontWeight="600" wordBreak="break-word">{user?.email || "Not provided"}</Text></Box></Box>
                <Divider />
                <Box display="flex" gap={3} alignItems="center" p={4}><Box color="#2563EB"><BsPhone /></Box><Box><Text fontSize="12px" color="#667085">Contact number</Text><Text fontWeight="600">{user?.phone || "Not provided"}</Text></Box></Box>
              </Box>
            )}
            <Box display="flex" justifyContent="flex-end" gap={3} mt={6}>
              <Button variant="ghost" onClick={onClose}>Close</Button>
              <Button leftIcon={<BsQrCode />} bg="#2563EB" color="white" _hover={{ bg: "#1D4ED8" }} onClick={() => setShowQr(!showQr)}>{showQr ? "View profile" : "Share via QR"}</Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ProfileModal;
