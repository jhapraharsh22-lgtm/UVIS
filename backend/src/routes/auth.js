const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  getTelegramConfig,
  checkPhone,
  verifyFirebaseToken,
  sendOtp,
  verifyOtp,
  getMe,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// Per-phone OTP rate limiter so school Wi-Fi / shared carrier IPs don't block students
const otpPhoneLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 12 : 50,
  keyGenerator: (req) => {
    const phone = String(req.body?.phone || '').trim();
    return phone ? `phone:${phone}` : `ip:${req.ip}`;
  },
  validate: { default: false },
  message: { success: false, message: 'Too many OTP attempts for this number. Please wait 10 minutes.' },
});

// High-ceiling IP safety limit to absorb DDoS while allowing hundreds of concurrent school logins
const authIpBurstLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 500,
  validate: { default: false },
  message: { success: false, message: 'Too many login requests from this network. Please wait briefly.' },
});

router.get('/telegram-config', getTelegramConfig);
router.post('/check-phone', authIpBurstLimiter, checkPhone);
router.post('/firebase-verify', authIpBurstLimiter, verifyFirebaseToken);
router.post('/send-otp', authIpBurstLimiter, otpPhoneLimiter, sendOtp);
router.post('/verify-otp', authIpBurstLimiter, otpPhoneLimiter, verifyOtp);
router.get('/me', authenticate, getMe);

module.exports = router;
