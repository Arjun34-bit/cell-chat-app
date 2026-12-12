const DEFAULTS = { soundEnabled: true, directMessageSound: true, groupMessageSound: true, activeConversationSound: true, volume: 0.45, doNotDisturb: false };
let audio;
let lastPlayedAt = 0;
const processed = new Map();

const storageKey = (userId) => `cellchat:notification-preferences:${userId}`;

export const getNotificationPreferences = (userId) => {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey(userId)) || "{}");
    return { ...DEFAULTS, ...stored, volume: Math.min(1, Math.max(0, Number(stored.volume ?? DEFAULTS.volume))) };
  } catch { return DEFAULTS; }
};

export const saveNotificationPreferences = (userId, preferences) => {
  localStorage.setItem(storageKey(userId), JSON.stringify({ ...DEFAULTS, ...preferences }));
};

const getAudio = () => {
  if (!audio) {
    audio = new Audio("/notification-sound/notificatipn-sound.mp3");
    audio.preload = "auto";
  }
  return audio;
};

export const unlockNotificationSound = () => { getAudio().load(); };

export const shouldPlayNotificationSound = ({ message, currentUser, activeConversationId, preferences }) => {
  const id = String(message?._id || "");
  const senderId = String(message?.sender?._id || message?.sender || "");
  const chatId = String(message?.chat?._id || message?.chat || "");
  if (!id || !currentUser?._id || senderId === String(currentUser._id)) return false;
  if (!preferences.soundEnabled || preferences.doNotDisturb) return false;
  if (message?.chat?.isGroupChat ? !preferences.groupMessageSound : !preferences.directMessageSound) return false;
  if (chatId === String(activeConversationId || "") && !preferences.activeConversationSound) return false;
  if (processed.has(id)) return false;
  processed.set(id, Date.now());
  if (processed.size > 200) processed.delete(processed.keys().next().value);
  return true;
};

export const playNotificationSound = async (volume = DEFAULTS.volume) => {
  const now = Date.now();
  if (now - lastPlayedAt < 850) return false;
  lastPlayedAt = now;
  const player = getAudio();
  player.volume = Math.min(1, Math.max(0, volume));
  player.currentTime = 0;
  try { await player.play(); return true; } catch { return false; }
};

export const resetNotificationSoundSession = () => { processed.clear(); lastPlayedAt = 0; };
