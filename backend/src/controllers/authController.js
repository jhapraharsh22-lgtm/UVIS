const axios = require('axios');
const pool = require('../config/db');
const { generateOTP } = require('../utils/msg91');
const { sendTelegramOTP, getBotUsername, isTelegramConfigured } = require('../utils/telegram');
const { generateToken } = require('../utils/jwt');

// ─── TELEGRAM PUBLIC CONFIG ───────────────────────────────────────────────────
const getTelegramConfig = async (req, res) => {
  return res.json({
    success: true,
    configured: isTelegramConfigured(),
    botUsername: getBotUsername(),
  });
};

// ─── CHECK PHONE REGISTERED BEFORE SENDING FIREBASE OTP ──────────────────────
const checkPhone = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid Indian mobile number' });
    }
    const { rows: users } = await pool.query(
      'SELECT id, role, is_active FROM users WHERE phone = $1',
      [phone]
    );
    if (!users.length || !users[0].is_active) {
      return res.status(404).json({
        success: false,
        message: 'Phone number not registered or inactive. Contact your school admin.',
      });
    }
    return res.json({ success: true, message: 'Phone number is registered' });
  } catch (err) {
    console.error('checkPhone error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── VERIFY FIREBASE PHONE ID TOKEN & ISSUE APP JWT ───────────────────────────
const verifyFirebaseToken = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: 'Firebase ID token is required' });
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: 'Firebase API key is not configured on the server yet.',
      });
    }

    // Verify idToken directly with Google Identity Toolkit
    const lookupRes = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      { idToken },
      { timeout: 6000 }
    );

    const fbUser = lookupRes.data?.users?.[0];
    const phoneNumber = fbUser?.phoneNumber || '';
    const digits = phoneNumber.replace(/\D/g, '');
    const phone = digits.length >= 10 ? digits.slice(-10) : '';

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Verified phone number missing from Firebase token' });
    }

    const { rows: users } = await pool.query(
      'SELECT id, name, phone, role, class_id, subject, otp_verified, is_active, avatar_url FROM users WHERE phone = $1',
      [phone]
    );

    if (!users.length || !users[0].is_active) {
      return res.status(404).json({
        success: false,
        message: 'Phone number not registered or inactive. Contact your school admin.',
      });
    }

    await pool.query('UPDATE users SET otp_verified = $2, updated_at = NOW() WHERE id = $1', [users[0].id, true]);

    const user = users[0];
    const token = generateToken({ id: user.id, role: user.role });

    return res.json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        class_id: user.class_id,
        subject: user.subject,
        otp_verified: true,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    console.error('verifyFirebaseToken error:', err.response?.data || err.message);
    return res.status(401).json({ success: false, message: 'Invalid or expired Firebase verification' });
  }
};

// ─── SEND OTP (Telegram if configured & linked, otherwise Dev Mode OTP) ────────
const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid Indian mobile number' });
    }

    // Check if user exists
    const { rows: users } = await pool.query(
      'SELECT id, name, role, is_active, telegram_chat_id FROM users WHERE phone = $1',
      [phone]
    );
    if (!users.length || !users[0].is_active) {
      return res.status(404).json({
        success: false,
        message: 'Phone number not registered or inactive. Contact admin.',
      });
    }

    const user = users[0];
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    await pool.query(
      'INSERT INTO otp_logs (phone, otp, expires_at) VALUES ($1, $2, $3)',
      [phone, otp, expiresAt]
    );

    // Opportunistically purge expired OTP rows so table stays small across 10k+ logins
    if (Math.random() < 0.05) {
      pool.query('DELETE FROM otp_logs WHERE expires_at < NOW()').catch(() => {});
    }

    if (isTelegramConfigured()) {
      if (!user.telegram_chat_id) {
        return res.status(400).json({
          success: false,
          needsTelegramLink: true,
          botUsername: getBotUsername(),
          message: 'First-time setup: open the School Telegram Bot and share your mobile number to receive OTPs.',
        });
      }
      const result = await sendTelegramOTP(user.telegram_chat_id, otp, user.name);
      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error || 'Failed to send Telegram OTP. Try again.',
        });
      }
      return res.json({
        success: true,
        message: 'OTP sent to your Telegram app!',
      });
    }

    // Dev OTP fallback when no SMS/Telegram provider is configured
    if (process.env.ALLOW_DEV_OTP === 'true' || process.env.NODE_ENV !== 'production') {
      console.log(`📱 [DEV MODE] OTP for +91${phone}: ${otp}`);
      return res.json({
        success: true,
        message: 'OTP generated (Dev Mode)',
        devOtp: otp,
      });
    }

    return res.status(503).json({
      success: false,
      message: 'OTP delivery provider is not configured.',
    });
  } catch (err) {
    console.error('sendOtp error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── VERIFY OTP ───────────────────────────────────────────────────────────────
const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
    }

    // Get latest valid OTP
    const { rows } = await pool.query(
      `SELECT * FROM otp_logs
       WHERE phone = $1 AND otp = $2 AND verified = false AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [phone, otp]
    );

    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    // Mark OTP verified and mark user as OTP-registered
    await pool.query('UPDATE otp_logs SET verified = true WHERE id = $1', [rows[0].id]);
    await pool.query('UPDATE users SET otp_verified = $2, updated_at = NOW() WHERE phone = $1', [phone, true]);

    // Fetch user
    const { rows: users } = await pool.query(
      'SELECT id, name, phone, role, class_id, subject, otp_verified, avatar_url FROM users WHERE phone = $1',
      [phone]
    );

    const user = users[0];
    const token = generateToken({ id: user.id, role: user.role });

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        class_id: user.class_id,
        subject: user.subject,
        otp_verified: Boolean(user.otp_verified),
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    console.error('verifyOtp error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── GET CURRENT USER ─────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.phone, u.role, u.class_id, u.avatar_url, u.subject, u.otp_verified,
              c.name as class_name, c.section, c.grade
       FROM users u
       LEFT JOIN classes c ON u.class_id = c.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getTelegramConfig,
  checkPhone,
  verifyFirebaseToken,
  sendOtp,
  verifyOtp,
  getMe,
};
