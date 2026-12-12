import { resetNotificationSoundSession, shouldPlayNotificationSound } from "./notificationSound.service";

const preferences = { soundEnabled: true, directMessageSound: true, groupMessageSound: true, activeConversationSound: true, volume: 0.5, doNotDisturb: false };
const user = { _id: "receiver" };
const message = { _id: "message-1", sender: { _id: "sender" }, chat: { _id: "chat-1", isGroupChat: false } };

beforeEach(resetNotificationSoundSession);

test("allows a new incoming direct message", () => {
  expect(shouldPlayNotificationSound({ message, currentUser: user, preferences })).toBe(true);
});

test("rejects own messages and duplicate events", () => {
  expect(shouldPlayNotificationSound({ message: { ...message, sender: user }, currentUser: user, preferences })).toBe(false);
  expect(shouldPlayNotificationSound({ message, currentUser: user, preferences })).toBe(true);
  expect(shouldPlayNotificationSound({ message, currentUser: user, preferences })).toBe(false);
});

test("respects group, active conversation, and do-not-disturb preferences", () => {
  expect(shouldPlayNotificationSound({ message: { ...message, chat: { ...message.chat, isGroupChat: true } }, currentUser: user, preferences: { ...preferences, groupMessageSound: false } })).toBe(false);
  expect(shouldPlayNotificationSound({ message, currentUser: user, activeConversationId: "chat-1", preferences: { ...preferences, activeConversationSound: false } })).toBe(false);
  expect(shouldPlayNotificationSound({ message, currentUser: user, preferences: { ...preferences, doNotDisturb: true } })).toBe(false);
});
