const { verifyToken } = require('../utils/jwt');
const pool = require('../config/db');
const cache = require('../utils/cache');

const USER_CACHE_TTL_MS = 60 * 1000; // 60 seconds

function invalidateUserCache(userId) {
  if (userId) cache.del(`auth_user:${userId}`);
}

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : req.query?.token;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const decoded = verifyToken(token);

    const cacheKey = `auth_user:${decoded.id}`;
    let user = cache.get(cacheKey);
    if (!user) {
      const { rows } = await pool.query(
        'SELECT id, name, phone, role, class_id, is_active FROM users WHERE id = $1',
        [decoded.id]
      );
      if (!rows.length) {
        return res.status(401).json({ success: false, message: 'User not found or inactive' });
      }
      user = rows[0];
      cache.set(cacheKey, user, USER_CACHE_TTL_MS);
    }

    if (!user.is_active) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = { authenticate, invalidateUserCache };
