const pool = require('../config/db');
const cache = require('../utils/cache');

// ─── HOMEWORK ─────────────────────────────────────────────────────────────────
const getHomework = async (req, res) => {
  try {
    const { class_id } = req.user;
    const { rows } = await pool.query(
      `SELECT h.*, hs.status as my_status,
              m.file_name AS attachment_name, m.mime_type AS attachment_mime, m.file_size AS attachment_size
       FROM homework h
       LEFT JOIN homework_submissions hs ON h.id = hs.homework_id AND hs.student_id = $1
       LEFT JOIN school_media m ON h.attachment_id = m.id
       WHERE h.class_id = $2
       ORDER BY h.due_date ASC`,
      [req.user.id, class_id]
    );
    return res.json({ success: true, homework: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const markHomeworkDone = async (req, res) => {
  try {
    const { homework_id } = req.params;
    await pool.query(
      `INSERT INTO homework_submissions (homework_id, student_id, status, submitted_at)
       VALUES ($1, $2, 'done', NOW())
       ON CONFLICT (homework_id, student_id) DO UPDATE SET status = 'done', submitted_at = NOW()`,
      [homework_id, req.user.id]
    );
    return res.json({ success: true, message: 'Homework marked as done!' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────
const getMyAttendance = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT date, status FROM attendance WHERE student_id = $1 ORDER BY date DESC LIMIT 60`,
      [req.user.id]
    );
    return res.json({ success: true, attendance: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GRADES ───────────────────────────────────────────────────────────────────
const getMyGrades = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT subject, exam_type, marks_obtained, total_marks, grade_letter, exam_date
       FROM grades WHERE student_id = $1 ORDER BY exam_date DESC`,
      [req.user.id]
    );
    return res.json({ success: true, grades: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── TIMETABLE ────────────────────────────────────────────────────────────────
const getMyTimetable = async (req, res) => {
  try {
    const { class_id } = req.user;
    if (!class_id) {
      return res.json({ success: true, timetable: [] });
    }
    const cacheKey = `timetable:${class_id}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, timetable: cached });
    }
    const { rows } = await pool.query(
      `SELECT t.*, u.name as teacher_name
       FROM timetable t
       LEFT JOIN users u ON t.teacher_id = u.id
       WHERE t.class_id = $1
       ORDER BY CASE day_of_week
         WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
         WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6
       END, t.period_number`,
      [class_id]
    );
    cache.set(cacheKey, rows, 30 * 1000);
    return res.json({ success: true, timetable: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── SCHOOL WEBSITES (approved by admin) ─────────────────────────────────────
const getSchoolWebsites = async (req, res) => {
  try {
    const cached = cache.get('websites:active');
    if (cached) {
      return res.json({ success: true, websites: cached });
    }
    const { rows } = await pool.query(
      'SELECT id, name, url, description, icon_url, category FROM school_websites WHERE is_active = true ORDER BY category, name'
    );
    cache.set('websites:active', rows, 60 * 1000);
    return res.json({ success: true, websites: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
const getNotifications = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
      [req.user.id]
    );
    return res.json({ success: true, notifications: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getHomework, markHomeworkDone,
  getMyAttendance, getMyGrades, getMyTimetable,
  getSchoolWebsites, getNotifications,
};
