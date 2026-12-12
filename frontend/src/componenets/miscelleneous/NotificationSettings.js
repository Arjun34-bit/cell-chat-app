import React, { useState } from "react";
import { Box, Button, FormLabel, Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Slider, SliderFilledTrack, SliderThumb, SliderTrack, Switch, Text, useDisclosure } from "@chakra-ui/react";
import { ChatState } from "../../Context/ChatProvider";
import { getNotificationPreferences, playNotificationSound, saveNotificationPreferences, unlockNotificationSound } from "../../services/notificationSound.service";

const NotificationSettings = ({ children }) => {
  const { user } = ChatState();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [preferences, setPreferences] = useState(() => getNotificationPreferences(user._id));
  const update = (key, value) => { const next = { ...preferences, [key]: value }; setPreferences(next); saveNotificationPreferences(user._id, next); };
  const toggles = [["soundEnabled","Notification sounds","Play a sound for eligible incoming messages."],["directMessageSound","Direct messages","Sound for new one-to-one messages."],["groupMessageSound","Group messages","Sound for new group messages."],["activeConversationSound","Open conversation","Play sound while viewing the conversation."],["doNotDisturb","Do not disturb","Silence every notification sound."]];
  return <><span onClick={() => { unlockNotificationSound(); onOpen(); }}>{children}</span><Modal isOpen={isOpen} onClose={onClose} isCentered size="lg"><ModalOverlay bg="rgba(15,23,42,.58)" /><ModalContent borderRadius="18px" mx={4}><ModalHeader>Notification settings</ModalHeader><ModalCloseButton /><ModalBody pb={7}>{toggles.map(([key,label,description]) => <Box key={key} display="flex" justifyContent="space-between" gap={4} py={3} borderBottom="1px solid #EEF0F4"><Box><Text fontWeight="700">{label}</Text><Text fontSize="13px" color="#667085">{description}</Text></Box><Switch colorScheme="blue" isChecked={preferences[key]} onChange={(event) => update(key,event.target.checked)} /></Box>)}<Box py={4}><FormLabel>Volume: {Math.round(preferences.volume * 100)}%</FormLabel><Slider value={preferences.volume * 100} onChange={(value) => update("volume",value/100)}><SliderTrack><SliderFilledTrack bg="#2563EB" /></SliderTrack><SliderThumb /></Slider></Box><Button onClick={() => playNotificationSound(preferences.volume)} variant="outline" borderColor="#2563EB" color="#2563EB">Test notification sound</Button></ModalBody></ModalContent></Modal></>;
};
export default NotificationSettings;
