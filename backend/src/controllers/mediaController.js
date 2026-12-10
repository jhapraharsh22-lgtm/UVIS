const pool = require('../config/db');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

function sanitizeFilename(name) {
  return String(name || 'file')
    .replace(/["\r\n\\/]/g, '_')
    .trim() || 'file';
}

// ─── LIST MEDIA METADATA (no base64 blob) ───────────────────────────────────
const listMedia = async (req, res) => {
  try {
    const { section } = req.query;
    const params = [];
    const conditions = [];

    if (section) {
      params.push(section);
      conditions.push(`m.section = $${params.length}`);
    }

    if (req.user.role === 'student') {
      if (req.user.class_id) {
        params.push(req.user.class_id);
        conditions.push(`(m.class_id IS NULL OR m.class_id = $${params.length})`);
      } else {
        conditions.push('m.class_id IS NULL');
      }
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT m.id, m.title, m.description, m.section, m.category, m.event_date,
              m.file_name, m.mime_type, m.file_size, m.class_id, m.uploaded_by, m.created_at,
              c.name AS class_name, c.section AS class_section,
              u.name AS uploaded_by_name
       FROM school_media m
       LEFT JOIN classes c ON m.class_id = c.id
       LEFT JOIN users u ON m.uploaded_by = u.id
       ${where}
       ORDER BY m.created_at DESC`,
      params
    );

    return res.json({ success: true, media: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── UPLOAD REAL PHOTO OR PDF ─────────────────────────────────────────────────
const uploadMedia = async (req, res) => {
  try {
    const {
      title,
      description = '',
      section = 'downloads',
      category = 'General',
      event_date = '',
      class_id = null,
      file_name,
      mime_type,
      file_data,
    } = req.body;

    if (!['gallery', 'downloads', 'homework', 'classwork'].includes(section)) {
      return res.status(400).json({ success: false, message: 'Invalid media section' });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    if (!file_name || !mime_type || !file_data) {
      return res.status(400).json({ success: false, message: 'Please select a photo or PDF file' });
    }
    if (!ALLOWED_MIME_TYPES.has(mime_type)) {
      return res.status(400).json({
        success: false,
        message: 'Only JPG, PNG, WebP, GIF photos and PDF files are supported',
      });
    }

    const cleanBase64 = String(file_data).replace(/^data:[^;]+;base64,/, '').trim();
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (!buffer.length) {
      return res.status(400).json({ success: false, message: 'Uploaded file is empty' });
    }
    if (buffer.length > MAX_FILE_BYTES) {
      return res.status(400).json({
        success: false,
        message: 'File is too large. Maximum allowed size is 8 MB.',
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO school_media
         (title, description, section, category, event_date, file_name, mime_type, file_size, file_data, class_id, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, title, description, section, category, event_date, file_name, mime_type, file_size, class_id, uploaded_by, created_at`,
      [
        String(title).trim(),
        description ? String(description).trim() : null,
        section,
        category || 'General',
        event_date || null,
        sanitizeFilename(file_name),
        mime_type,
        buffer.length,
        cleanBase64,
        class_id || null,
        req.user.id,
      ]
    );

    return res.status(201).json({ success: true, media: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── STREAM BINARY PHOTO OR PDF ───────────────────────────────────────────────
const getMediaFile = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT file_name, mime_type, file_data FROM school_media WHERE id = $1',
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const file = rows[0];
    const buf = Buffer.from(file.file_data, 'base64');
    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';

    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Content-Length', buf.length);
    res.setHeader('Content-Disposition', `${disposition}; filename="${sanitizeFilename(file.file_name)}"`);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    return res.send(buf);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE MEDIA ─────────────────────────────────────────────────────────────
const deleteMedia = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, uploaded_by FROM school_media WHERE id = $1', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    if (req.user.role !== 'admin' && rows[0].uploaded_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only Admin or uploader can delete this file' });
    }

    await pool.query('UPDATE homework SET attachment_id = NULL WHERE attachment_id = $1', [req.params.id]);
    await pool.query('DELETE FROM school_media WHERE id = $1', [req.params.id]);
    return res.json({ success: true, message: 'File deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { listMedia, uploadMedia, getMediaFile, deleteMedia };
