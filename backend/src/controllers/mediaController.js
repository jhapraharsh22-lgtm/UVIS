const pool = require('../config/db');

const VALID_SECTIONS = new Set(['gallery', 'downloads', 'homework', 'classwork', 'videos']);

const EXT_MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogg': 'video/ogg',
  '.ogv': 'video/ogg',
  '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo',
  '.3gp': 'video/3gpp',
};

function sanitizeFilename(name) {
  return String(name || 'file')
    .replace(/["\r\n\\/]/g, '_')
    .trim() || 'file';
}

function inferMimeType(mime, fileName) {
  const cleanMime = String(mime || '').split(';')[0].trim().toLowerCase();
  if (cleanMime && cleanMime !== 'application/octet-stream') {
    return cleanMime;
  }
  const lower = String(fileName || '').toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot !== -1 && EXT_MIME_MAP[lower.slice(dot)]) {
    return EXT_MIME_MAP[lower.slice(dot)];
  }
  return cleanMime || 'application/octet-stream';
}

function isAllowedMime(mime) {
  return (
    mime.startsWith('image/') ||
    mime.startsWith('video/') ||
    mime === 'application/pdf'
  );
}

// ─── LIST MEDIA METADATA (no file bytes) ──────────────────────────────────────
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

// ─── INSERT MEDIA RECORD HELPER ───────────────────────────────────────────────
async function insertMediaRecord({
  title,
  description = '',
  section = 'downloads',
  category = 'General',
  event_date = '',
  class_id = null,
  file_name,
  mime_type,
  buffer,
  uploaded_by,
}) {
  if (!VALID_SECTIONS.has(section)) {
    const err = new Error('Invalid media section');
    err.statusCode = 400;
    throw err;
  }
  if (!title || !String(title).trim()) {
    const err = new Error('Title is required');
    err.statusCode = 400;
    throw err;
  }
  if (!file_name || !buffer || !buffer.length) {
    const err = new Error('Please select a photo, PDF, or video file');
    err.statusCode = 400;
    throw err;
  }

  const finalMime = inferMimeType(mime_type, file_name);
  if (!isAllowedMime(finalMime)) {
    const err = new Error('Only photo, PDF, and video files are supported');
    err.statusCode = 400;
    throw err;
  }

  const { rows } = await pool.query(
    `INSERT INTO school_media
       (title, description, section, category, event_date, file_name, mime_type, file_size, file_data, file_blob, class_id, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id, title, description, section, category, event_date, file_name, mime_type, file_size, class_id, uploaded_by, created_at`,
    [
      String(title).trim(),
      description ? String(description).trim() : null,
      section,
      category || 'General',
      event_date || null,
      sanitizeFilename(file_name),
      finalMime,
      buffer.length,
      '',
      buffer,
      class_id || null,
      uploaded_by,
    ]
  );

  return rows[0];
}

// ─── UPLOAD VIA JSON (legacy/small helper) ────────────────────────────────────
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

    if (!file_data) {
      return res.status(400).json({ success: false, message: 'Please select a file' });
    }
    const cleanBase64 = String(file_data).replace(/^data:[^;]+;base64,/, '').trim();
    const buffer = Buffer.from(cleanBase64, 'base64');

    const media = await insertMediaRecord({
      title,
      description,
      section,
      category,
      event_date,
      class_id,
      file_name,
      mime_type,
      buffer,
      uploaded_by: req.user.id,
    });

    return res.status(201).json({ success: true, media });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

// ─── UPLOAD RAW BINARY STREAM (NO SIZE LIMIT, NO BASE64 OVERHEAD) ─────────────
const uploadRawMedia = async (req, res) => {
  try {
    const rawMeta = req.headers['x-media-meta'];
    if (!rawMeta) {
      return res.status(400).json({ success: false, message: 'Missing file metadata header' });
    }

    let meta;
    try {
      meta = JSON.parse(decodeURIComponent(String(rawMeta)));
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid file metadata' });
    }

    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    const media = await insertMediaRecord({
      title: meta.title,
      description: meta.description || '',
      section: meta.section || 'downloads',
      category: meta.category || 'General',
      event_date: meta.event_date || '',
      class_id: meta.class_id || null,
      file_name: meta.file_name,
      mime_type: meta.mime_type || req.headers['content-type'],
      buffer,
      uploaded_by: req.user.id,
    });

    return res.status(201).json({ success: true, media });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

// ─── STREAM BINARY PHOTO, PDF, OR VIDEO (WITH RANGE SUPPORT) ─────────────────
const getMediaFile = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT file_name, mime_type, file_blob, file_data FROM school_media WHERE id = $1',
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const file = rows[0];
    const buf = file.file_blob
      ? Buffer.from(file.file_blob)
      : Buffer.from(file.file_data || '', 'base64');

    const total = buf.length;
    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';
    const safeName = sanitizeFilename(file.file_name);

    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'private, max-age=3600');

    const range = req.headers.range;
    if (range && !isDownload && total > 0) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
        if (start >= total || start > end) {
          res.setHeader('Content-Range', `bytes */${total}`);
          return res.status(416).end();
        }
        const chunk = buf.subarray(start, end + 1);
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', chunk.length);
        return res.send(chunk);
      }
    }

    res.setHeader('Content-Length', total);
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
    await pool.query('UPDATE classwork SET attachment_id = NULL WHERE attachment_id = $1', [req.params.id]);
    await pool.query('DELETE FROM school_videos WHERE media_id = $1', [req.params.id]);
    await pool.query('DELETE FROM school_media WHERE id = $1', [req.params.id]);
    return res.json({ success: true, message: 'File deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { listMedia, uploadMedia, uploadRawMedia, getMediaFile, deleteMedia };
