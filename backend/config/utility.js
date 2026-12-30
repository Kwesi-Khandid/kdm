const crypto = require("crypto");

const ALGORITHM = "aes-256-cbc";
const IV_LENGTH = 16;

const getSecretKey = () => {
  const raw = process.env.ENCRYPT;
  if (!raw || typeof raw !== "string") {
    throw new Error("Missing ENCRYPT environment variable");
  }
  const key = Buffer.from(raw, "hex");
  if (key.length !== 32) {
    throw new Error(`Invalid ENCRYPT key length: expected 32 bytes (64 hex chars), got ${key.length}`);
  }
  return key;
};

function encryption(text) {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("Cannot encrypt empty or non-string value");
  }

  const secretKey = getSecretKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, secretKey, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  return `${iv.toString("hex")}:${encrypted}`;
}

function decryption(encryptedText) {
  if (typeof encryptedText !== "string" || !encryptedText.includes(":")) {
    throw new Error("Invalid encrypted text format");
  }

  const [ivHex, encryptedData, ...rest] = encryptedText.split(":");
  if (!ivHex || !encryptedData || rest.length > 0) {
    throw new Error("Malformed encrypted payload");
  }

  const iv = Buffer.from(ivHex, "hex");
  if (iv.length !== IV_LENGTH) {
    throw new Error("Invalid IV length");
  }

  const secretKey = getSecretKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, secretKey, iv);

  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

module.exports = {
  encryption,
  decryption,
};