import crypto from "node:crypto";

const getEncryptionKey = () =>
  crypto.createHash("sha256")
    .update(process.env.DELIVERY_OTP_ENCRYPTION_KEY || "development-delivery-otp-key")
    .digest();

export const generateDeliveryOtp = (scope) => {
  const code = String(crypto.randomInt(100000, 1000000));
  return {
    code,
    hash: crypto.createHash("sha256").update(`${scope}:${code}`).digest("hex"),
    encrypted: encryptDeliveryOtp(code)
  };
};

export const encryptDeliveryOtp = (code) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(code), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
};

export const decryptDeliveryOtp = (encrypted) => {
  const payload = Buffer.from(encrypted, "base64");
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
};

export const verifyDeliveryOtp = (scope, code, hash) =>
  secureStringEquals(
    crypto.createHash("sha256").update(`${scope}:${String(code)}`).digest("hex"),
    hash
  );

export const secureStringEquals = (first, second) => {
  const firstBuffer = Buffer.from(String(first || ""));
  const secondBuffer = Buffer.from(String(second || ""));
  return (
    firstBuffer.length === secondBuffer.length &&
    crypto.timingSafeEqual(firstBuffer, secondBuffer)
  );
};
