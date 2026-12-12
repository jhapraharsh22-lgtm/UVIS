const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const cache = require('../utils/cache');
const { invalidateUserCache } = require('../middleware/auth');

// ─── GET ALL USERS ─────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { role, limit, offset } = req.query;
    let query = `SELECT u.id, u.name, u.phone, u.role, u.class_id, u.subject, u.is_active, u.otp_verified, u.created_at,
                        c.name as class_name, c.section, c.grade
                 FROM users u LEFT JOIN classes c ON u.class_id = c.id`;
    const params = [];
    if (role) {
      query += ' WHERE u.role = $1';
      params.push(role);
    }
    query += ' ORDER BY u.created_at DESC';
    if (limit) {
      const lim = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 500);
      const off = Math.max(parseInt(offset, 10) || 0, 0);
      params.push(lim, off);
      query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;
    }
    const { rows } = await pool.query(query, params);
    return res.json({ success: true, users: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADD USER (admin creates users) ───────────────────────────────────────────
const addUser = async (req, res) => {
  try {
    const { name, phone, role, class_id, subject } = req.body;
    if (!name || !phone || !role) {
      return res.status(400).json({ success: false, message: 'name, phone, role are required' });
    }
    if (!['student','teacher','coordinator','supervisor','admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const cleanClassId = role === 'admin' ? null : (class_id || null);
    const cleanSubject = ['teacher', 'coordinator', 'supervisor'].includes(role) ? (subject || null) : null;

    const { rows } = await pool.query(
      `INSERT INTO users (name, phone, role, class_id, subject, otp_verified)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, phone, role, class_id, subject, otp_verified`,
      [name, phone, role, cleanClassId, cleanSubject, false]
    );
    return res.status(201).json({ success: true, user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ success: false, message: 'Phone number already registered' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── UPDATE USER ───────────────────────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role, class_id, subject, is_active } = req.body;
    const cleanClassId = role === 'admin' ? null : class_id;
    const cleanSubject = role === 'student' || role === 'admin' ? null : subject;

    const { rows } = await pool.query(
      `UPDATE users SET
        name = COALESCE($1, name),
        phone = COALESCE($2, phone),
        role = COALESCE($3, role),
        class_id = $4,
        subject = $5,
        is_active = COALESCE($6, is_active),
        updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [name, phone, role, cleanClassId || null, cleanSubject || null, is_active, id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    invalidateUserCache(id);
    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE USER ───────────────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    invalidateUserCache(id);
    return res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── MANAGE CLASSES ────────────────────────────────────────────────────────────
const getClasses = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, COUNT(u.id)::int AS student_count
       FROM classes c
       LEFT JOIN users u ON u.class_id = c.id AND u.role = 'student'
       GROUP BY c.id
       ORDER BY CAST(COALESCE(NULLIF(c.grade, ''), '999') AS INTEGER), c.section, c.name`
    );
    return res.json({ success: true, classes: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addClass = async (req, res) => {
  try {
    const { name, section, grade } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Class name is required' });
    }
    const { rows } = await pool.query(
      'INSERT INTO classes (name, section, grade) VALUES ($1, $2, $3) RETURNING *',
      [name, section || null, grade || null]
    );
    return res.status(201).json({ success: true, class: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteClass = async (req, res) => {
  try {
    await pool.query('DELETE FROM classes WHERE id = $1', [req.params.id]);
    return res.json({ success: true, message: 'Class deleted successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── SCHOOL WEBSITES ───────────────────────────────────────────────────────────
const getWebsites = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM school_websites WHERE is_active = true ORDER BY category, name'
    );
    return res.json({ success: true, websites: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addWebsite = async (req, res) => {
  try {
    const { name, url, description, icon_url, category } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO school_websites (name, url, description, icon_url, category, added_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, url, description, icon_url, category || 'General', req.user.id]
    );
    cache.invalidatePrefix('websites:');
    return res.status(201).json({ success: true, website: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteWebsite = async (req, res) => {
  try {
    await pool.query('UPDATE school_websites SET is_active = false WHERE id = $1', [req.params.id]);
    cache.invalidatePrefix('websites:');
    return res.json({ success: true, message: 'Website removed' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── SOCIAL LINKS ──────────────────────────────────────────────────────────────
const getSocialLinks = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM social_links WHERE is_active = true ORDER BY display_order'
    );
    return res.json({ success: true, social_links: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addSocialLink = async (req, res) => {
  try {
    const { platform, url, handle, icon, display_order } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO social_links (platform, url, handle, icon, display_order, added_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [platform, url, handle, icon, display_order || 0, req.user.id]
    );
    cache.invalidatePrefix('social:');
    return res.status(201).json({ success: true, social_link: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteSocialLink = async (req, res) => {
  try {
    await pool.query('UPDATE social_links SET is_active = false WHERE id = $1', [req.params.id]);
    cache.invalidatePrefix('social:');
    return res.json({ success: true, message: 'Social link removed' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── TELEGRAM BOT OTP CONFIG ──────────────────────────────────────────────────
const getOtpConfig = async (req, res) => {
  const { getBotUsername, isTelegramConfigured } = require('../utils/telegram');
  return res.json({
    success: true,
    configured: isTelegramConfigured(),
    provider: 'telegram',
    botUsername: getBotUsername(),
  });
};

const saveOtpConfig = async (req, res) => {
  try {
    const { botToken, botUsername } = req.body;
    if (!botToken) {
      return res.status(400).json({ success: false, message: 'Telegram Bot Token is required' });
    }

    process.env.TELEGRAM_BOT_TOKEN = botToken.trim();
    process.env.TELEGRAM_BOT_USERNAME = (botUsername || '').replace(/^@/, '').trim();

    const envPath = path.join(__dirname, '../../.env');
    let lines = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8').split(/\r?\n/) : [];
    const updates = {
      TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
      TELEGRAM_BOT_USERNAME: process.env.TELEGRAM_BOT_USERNAME,
    };

    for (const [k, v] of Object.entries(updates)) {
      const idx = lines.findIndex((l) => l.startsWith(`${k}=`));
      if (idx >= 0) lines[idx] = `${k}=${v}`;
      else lines.push(`${k}=${v}`);
    }
    fs.writeFileSync(envPath, lines.filter((l, i, arr) => i < arr.length - 1 || l !== '').join('\n') + '\n');

    const { startTelegramPolling } = require('../utils/telegram');
    startTelegramPolling();

    return res.json({ success: true, message: 'Telegram OTP Bot configuration saved!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllUsers, addUser, updateUser, deleteUser,
  getClasses, addClass, deleteClass,
  getWebsites, addWebsite, deleteWebsite,
  getSocialLinks, addSocialLink, deleteSocialLink,
  getOtpConfig, saveOtpConfig,
};
