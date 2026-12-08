const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;

const otpStore = new Map();

const hashOtp = (otp) => {
  return crypto.createHash('sha256').update(String(otp)).digest();
};

/**
 * Generate and store a 6-digit OTP for the given email.
 */
const createOtp = (email, userId) => {
  const key = email.trim().toLowerCase();
  const otp = crypto.randomInt(100000, 1000000).toString();
  otpStore.set(key, {
    otpHash: hashOtp(otp),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    userId
  });
  return otp;
};

/**
 * Verify a 6-digit OTP for the given email.
 */
const verifyOtp = (email, otp) => {
  const key = email.trim().toLowerCase();
  const record = otpStore.get(key);

  if (!record) {
    return { valid: false, message: 'No active OTP found. Please sign in again to request a new OTP.' };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    return { valid: false, message: 'Too many incorrect OTP attempts. Please sign in again.' };
  }

  const candidateHash = hashOtp(String(otp).trim());
  const isMatch =
    candidateHash.length === record.otpHash.length &&
    crypto.timingSafeEqual(candidateHash, record.otpHash);

  if (!isMatch) {
    record.attempts += 1;
    const remaining = MAX_ATTEMPTS - record.attempts;
    return {
      valid: false,
      message: remaining > 0
        ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
        : 'Too many incorrect OTP attempts. Please sign in again.'
    };
  }

  otpStore.delete(key);
  return { valid: true, userId: record.userId };
};

const clearOtp = (email) => {
  otpStore.delete(email.trim().toLowerCase());
};

module.exports = {
  createOtp,
  verifyOtp,
  clearOtp
};
