const pool = require('../config/db');
const cache = require('../utils/cache');

// ─── GET MY CLASSES ───────────────────────────────────────────────────────────
const getMyClasses = async (req, res) => {
  try {
    let rows = [];
    if (req.user.role === 'teacher' && req.query.all !== 'true') {
      const assigned = await pool.query(
        `SELECT DISTINCT c.*, (SELECT COUNT(*)::int FROM users u WHERE u.class_id = c.id AND u.role = 'student') AS student_count
         FROM classes c
         JOIN timetable t ON c.id = t.class_id
         WHERE t.teacher_id = $1
         ORDER BY c.grade, c.section`,
        [req.user.id]
      );
      rows = assigned.rows;
    }

    if (req.user.role !== 'teacher' || req.query.all === 'true' || rows.length === 0) {
      const all = await pool.query(
        `SELECT c.*, COUNT(u.id)::int AS student_count
         FROM classes c
         LEFT JOIN users u ON u.class_id = c.id AND u.role = 'student'
         GROUP BY c.id
         ORDER BY CAST(COALESCE(NULLIF(c.grade, ''), '999') AS INTEGER), c.section, c.name`
      );
      rows = all.rows;
    }
    return res.json({ success: true, classes: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET TEACHERS (for coordinator/supervisor & timetable) ────────────────────
const getTeachers = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, phone, role, subject, is_active
       FROM users
       WHERE role IN ('teacher', 'coordinator', 'supervisor') AND is_active = true
       ORDER BY role, name`
    );
    return res.json({ success: true, teachers: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET STUDENTS IN CLASS ────────────────────────────────────────────────────
const getStudentsByClass = async (req, res) => {
  try {
    const { class_id } = req.params;
    const { rows } = await pool.query(
      `SELECT id, name, phone FROM users WHERE class_id = $1 AND role = 'student' ORDER BY name`,
      [class_id]
    );
    return res.json({ success: true, students: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── HOMEWORK ─────────────────────────────────────────────────────────────────
const getHomework = async (req, res) => {
  try {
    const { class_id } = req.query;
    const params = [];
    let where = '';
    if (class_id) {
      where = 'WHERE h.class_id = $1';
      params.push(class_id);
    } else if (req.user.role === 'teacher') {
      where = 'WHERE h.created_by = $1';
      params.push(req.user.id);
    }

    const { rows } = await pool.query(
      `SELECT h.*, c.name AS class_name, c.section,
              m.file_name AS attachment_name, m.mime_type AS attachment_mime, m.file_size AS attachment_size,
              COUNT(hs.id) FILTER (WHERE hs.status = 'done')::int AS done_count,
              COUNT(hs.id)::int AS total_students
       FROM homework h
       LEFT JOIN classes c ON h.class_id = c.id
       LEFT JOIN school_media m ON h.attachment_id = m.id
       LEFT JOIN homework_submissions hs ON h.id = hs.homework_id
       ${where}
       GROUP BY h.id, c.name, c.section, m.file_name, m.mime_type, m.file_size
       ORDER BY h.due_date DESC, h.created_at DESC`,
      params
    );
    return res.json({ success: true, homework: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createHomework = async (req, res) => {
  try {
    const { title, description, subject, due_date, class_id, attachment_id = null } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO homework (title, description, subject, due_date, class_id, attachment_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, subject, due_date, class_id, attachment_id || null, req.user.id]
    );

    // Auto-create pending submissions for all students in class
    await pool.query(
      `INSERT INTO homework_submissions (homework_id, student_id, status)
       SELECT $1, id, 'pending' FROM users WHERE class_id = $2 AND role = 'student'`,
      [rows[0].id, class_id]
    );

    return res.status(201).json({ success: true, homework: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteHomework = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT attachment_id FROM homework WHERE id = $1', [req.params.id]);
    await pool.query('DELETE FROM homework WHERE id = $1', [req.params.id]);
    if (rows[0]?.attachment_id) {
      await pool.query('DELETE FROM school_media WHERE id = $1', [rows[0].attachment_id]);
    }
    return res.json({ success: true, message: 'Homework deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── MARK ATTENDANCE ──────────────────────────────────────────────────────────
const markAttendance = async (req, res) => {
  try {
    const { class_id, date, attendance } = req.body;
    // attendance: [{ student_id, status }]
    const promises = attendance.map(({ student_id, status }) =>
      pool.query(
        `INSERT INTO attendance (student_id, class_id, date, status, marked_by)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (student_id, date) DO UPDATE SET status = $4`,
        [student_id, class_id, date, status, req.user.id]
      )
    );
    await Promise.all(promises);
    return res.json({ success: true, message: 'Attendance saved' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET ATTENDANCE FOR CLASS ─────────────────────────────────────────────────
const getAttendance = async (req, res) => {
  try {
    const { class_id, date } = req.query;
    const { rows } = await pool.query(
      `SELECT a.*, u.name as student_name
       FROM attendance a JOIN users u ON a.student_id = u.id
       WHERE a.class_id = $1 AND a.date = $2`,
      [class_id, date]
    );
    return res.json({ success: true, attendance: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADD / GET / DELETE GRADES ────────────────────────────────────────────────
const getGrades = async (req, res) => {
  try {
    const { class_id } = req.query;
    const params = [];
    let where = '';
    if (class_id) {
      where = 'WHERE g.class_id = $1';
      params.push(class_id);
    }
    const { rows } = await pool.query(
      `SELECT g.*, u.name AS student_name, c.name AS class_name, c.section
       FROM grades g
       JOIN users u ON g.student_id = u.id
       LEFT JOIN classes c ON g.class_id = c.id
       ${where}
       ORDER BY g.created_at DESC LIMIT 100`,
      params
    );
    return res.json({ success: true, grades: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addGrade = async (req, res) => {
  try {
    const { student_id, class_id, subject, exam_type, marks_obtained, total_marks, grade_letter, exam_date } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO grades (student_id, class_id, subject, exam_type, marks_obtained, total_marks, grade_letter, exam_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [student_id, class_id, subject, exam_type, marks_obtained, total_marks, grade_letter, exam_date || null, req.user.id]
    );
    return res.status(201).json({ success: true, grade: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteGrade = async (req, res) => {
  try {
    await pool.query('DELETE FROM grades WHERE id = $1', [req.params.id]);
    return res.json({ success: true, message: 'Grade deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── MANAGE TIMETABLE ─────────────────────────────────────────────────────────
const getTimetable = async (req, res) => {
  try {
    const { class_id } = req.query;
    const params = [];
    let where = '';
    if (class_id) {
      where = 'WHERE t.class_id = $1';
      params.push(class_id);
    }
    const { rows } = await pool.query(
      `SELECT t.*, u.name AS teacher_name, c.name AS class_name, c.section
       FROM timetable t
       LEFT JOIN users u ON t.teacher_id = u.id
       LEFT JOIN classes c ON t.class_id = c.id
       ${where}
       ORDER BY CASE t.day_of_week
         WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
         WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6
       END, t.period_number`,
      params
    );
    return res.json({ success: true, timetable: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addTimetableEntry = async (req, res) => {
  try {
    const { class_id, day_of_week, period_number, subject, teacher_id, start_time, end_time } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO timetable (class_id, day_of_week, period_number, subject, teacher_id, start_time, end_time)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [class_id, day_of_week, period_number, subject, teacher_id || null, start_time, end_time]
    );
    cache.invalidatePrefix('timetable:');
    return res.status(201).json({ success: true, entry: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteTimetableEntry = async (req, res) => {
  try {
    await pool.query('DELETE FROM timetable WHERE id = $1', [req.params.id]);
    cache.invalidatePrefix('timetable:');
    return res.json({ success: true, message: 'Timetable entry deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getMyClasses, getTeachers, getStudentsByClass,
  getHomework, createHomework, deleteHomework,
  markAttendance, getAttendance,
  getGrades, addGrade, deleteGrade,
  getTimetable, addTimetableEntry, deleteTimetableEntry,
};
