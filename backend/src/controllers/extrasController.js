const pool = require('../config/db');
const cache = require('../utils/cache');

// ─── VIDEOS ───────────────────────────────────────────────────────────────────
const getVideos = async (req, res) => {
  try {
    const isStudent = req.user.role === 'student';
    const cacheKey = `videos:${isStudent ? (req.user.class_id || 'none') : 'staff'}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, videos: cached });
    }

    const params = [];
    let where = '';

    if (isStudent) {
      if (req.user.class_id) {
        params.push(req.user.class_id);
        where = 'WHERE (v.class_id IS NULL OR v.class_id = $1)';
      } else {
        where = 'WHERE v.class_id IS NULL';
      }
    }

    const { rows } = await pool.query(
      `SELECT v.*, c.name AS class_name, c.section AS class_section,
              m.file_name AS media_name, m.mime_type AS media_mime, m.file_size AS media_size
       FROM school_videos v
       LEFT JOIN classes c ON v.class_id = c.id
       LEFT JOIN school_media m ON v.media_id = m.id
       ${where}
       ORDER BY v.created_at DESC`,
      params
    );
    cache.set(cacheKey, rows, 30 * 1000);
    return res.json({ success: true, videos: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createVideo = async (req, res) => {
  try {
    const { title, url = '', media_id = null, video_date = '', description = '', class_id = null } = req.body;
    const cleanTitle = String(title || '').trim();
    const cleanUrl = String(url || '').trim();

    if (!cleanTitle) {
      return res.status(400).json({ success: false, message: 'Video title is required' });
    }
    if (!cleanUrl && !media_id) {
      return res.status(400).json({ success: false, message: 'Please provide a video URL or upload a video file' });
    }
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      return res.status(400).json({ success: false, message: 'Video URL must start with http:// or https://' });
    }

    const { rows } = await pool.query(
      `INSERT INTO school_videos (title, url, media_id, video_date, description, class_id, added_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [cleanTitle, cleanUrl, media_id || null, String(video_date).trim() || null, String(description).trim() || null, class_id || null, req.user.id]
    );
    cache.invalidatePrefix('videos:');
    return res.status(201).json({ success: true, video: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteVideo = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, added_by, media_id FROM school_videos WHERE id = $1', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    if (req.user.role !== 'admin' && rows[0].added_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only Admin or uploader can delete this video' });
    }
    await pool.query('DELETE FROM school_videos WHERE id = $1', [req.params.id]);
    if (rows[0].media_id) {
      await pool.query('DELETE FROM school_media WHERE id = $1', [rows[0].media_id]);
    }
    cache.invalidatePrefix('videos:');
    cache.invalidatePrefix('media:');
    return res.json({ success: true, message: 'Video deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── CLASSWORK ────────────────────────────────────────────────────────────────
const getClasswork = async (req, res) => {
  try {
    const params = [];
    let where = '';

    if (req.user.role === 'student') {
      if (!req.user.class_id) {
        return res.json({ success: true, classwork: [] });
      }
      params.push(req.user.class_id);
      where = 'WHERE cw.class_id = $1';
    } else if (req.query.class_id) {
      params.push(req.query.class_id);
      where = 'WHERE cw.class_id = $1';
    }

    const { rows } = await pool.query(
      `SELECT cw.*, c.name AS class_name, c.section AS class_section,
              u.name AS teacher_name,
              m.file_name AS attachment_name, m.mime_type AS attachment_mime, m.file_size AS attachment_size
       FROM classwork cw
       LEFT JOIN classes c ON cw.class_id = c.id
       LEFT JOIN users u ON cw.created_by = u.id
       LEFT JOIN school_media m ON cw.attachment_id = m.id
       ${where}
       ORDER BY cw.work_date DESC, cw.created_at DESC`,
      params
    );
    return res.json({ success: true, classwork: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createClasswork = async (req, res) => {
  try {
    const { subject, topic, summary = '', work_date, class_id, attachment_id = null } = req.body;
    if (!subject || !topic || !work_date || !class_id) {
      return res.status(400).json({ success: false, message: 'Class, subject, topic, and date are required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO classwork (subject, topic, summary, work_date, class_id, attachment_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [String(subject).trim(), String(topic).trim(), String(summary || '').trim(), work_date, class_id, attachment_id || null, req.user.id]
    );
    cache.invalidatePrefix('classwork:');
    return res.status(201).json({ success: true, classwork: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteClasswork = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT attachment_id FROM classwork WHERE id = $1', [req.params.id]);
    await pool.query('DELETE FROM classwork WHERE id = $1', [req.params.id]);
    if (rows[0]?.attachment_id) {
      await pool.query('DELETE FROM school_media WHERE id = $1', [rows[0].attachment_id]);
    }
    cache.invalidatePrefix('classwork:');
    return res.json({ success: true, message: 'Classwork deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getVideos,
  createVideo,
  deleteVideo,
  getClasswork,
  createClasswork,
  deleteClasswork,
};
