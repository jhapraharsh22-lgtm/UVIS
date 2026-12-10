const express = require('express');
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

router.get('/telegram-config', getTelegramConfig);
router.post('/check-phone', checkPhone);
router.post('/firebase-verify', verifyFirebaseToken);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/me', authenticate, getMe);

module.exports = router;
