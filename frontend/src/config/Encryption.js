import CryptoJS from "crypto-js";

export const encryptMessage = (encMsg) => {
  const secretKey = "julie2017mersal";

  const encryptedData = CryptoJS.AES.encrypt(encMsg, secretKey).toString();

  return encryptedData;
};

export const decryptMessage = (decMsg) => {
  if (typeof decMsg !== "string" || !decMsg) return "";

  // CryptoJS AES values created by encryptMessage use the OpenSSL salted
  // base64 prefix below. Current messages are stored as plain text, so avoid
  // passing them through the UTF-8 decoder.
  if (!decMsg.startsWith("U2FsdGVkX1")) return decMsg;

  const secretKey = "julie2017mersal";
  try {
    const decryptedBytes = CryptoJS.AES.decrypt(decMsg, secretKey);
    return decryptedBytes.toString(CryptoJS.enc.Utf8) || decMsg;
  } catch (error) {
    return decMsg;
  }
};
