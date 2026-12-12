import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  useDisclosure,
} from "@chakra-ui/react";
import {
  EmailShareButton,
  FacebookShareButton,
  InstapaperShareButton,
  LinkedinShareButton,
  PinterestShareButton,
  TelegramShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
  EmailIcon,
  LinkedinIcon,
} from "react-share";

const Settings = ({ children }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const shareUrl = "https://cell-chat.onrender.com/";
  const title = "Join, Cell-Chat for new xP-rience";
  return (
    <>
      {children ? <span onClick={onOpen}>{children}</span> : <Button onClick={onOpen} w="100%" variant="ghost" justifyContent="flex-start">Share Cell-Chat</Button>}

      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={onClose}>
        <ModalOverlay bg="rgba(18,16,38,.58)" backdropFilter="blur(3px)" />
        <ModalContent borderRadius="18px" mx={4}>
          <ModalHeader>Share Cell-Chat</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <p style={{ color: "#667085", marginBottom: 16 }}>Invite someone to join your Cell-Chat workspace.</p>
            <div style={{ display: "flex", gap: 12 }}>
            <FacebookShareButton url={shareUrl} quote={title}>
              <FacebookIcon size={32} round />
            </FacebookShareButton>
            <TwitterShareButton url={shareUrl} title={title}>
              <TwitterIcon size={32} round />
            </TwitterShareButton>
            <LinkedinShareButton url={shareUrl} title={title}>
              <LinkedinIcon size={32} round />
            </LinkedinShareButton>
            <WhatsappShareButton url={shareUrl} title={title}>
              <WhatsappIcon size={32} round />
            </WhatsappShareButton>
            </div>
          </ModalBody>

          <ModalFooter>
            <Button colorScheme="gray" mr={3} onClick={onClose}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default Settings;
