// Public social links route (available to all logged-in users)
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const pool = require('../config/db');
const cache = require('../utils/cache');

router.get('/', authenticate, async (req, res) => {
  try {
    const cached = cache.get('social:active');
    if (cached) {
      return res.json({ success: true, social_links: cached });
    }
    const { rows } = await pool.query(
      'SELECT * FROM social_links WHERE is_active = true ORDER BY display_order'
    );
    cache.set('social:active', rows, 60 * 1000);
    return res.json({ success: true, social_links: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
