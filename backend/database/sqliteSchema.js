const UUID_EXPR =
  "(lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('89ab', abs(randomblob(1)) % 4 + 1, 1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))))";

function initSqliteSchema(db) {
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      name TEXT NOT NULL,
      section TEXT,
      grade TEXT,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'coordinator', 'supervisor', 'admin')),
      class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
      subject TEXT,
      avatar_url TEXT,
      is_active INTEGER DEFAULT 1,
      otp_verified INTEGER DEFAULT 0,
      telegram_chat_id TEXT,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS otp_logs (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      phone TEXT NOT NULL,
      otp TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      verified INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS homework (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      title TEXT NOT NULL,
      description TEXT,
      subject TEXT NOT NULL,
      due_date TEXT NOT NULL,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      attachment_id TEXT,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS homework_submissions (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      homework_id TEXT REFERENCES homework(id) ON DELETE CASCADE,
      student_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
      submitted_at TEXT,
      UNIQUE(homework_id, student_id)
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      student_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      status TEXT DEFAULT 'absent' CHECK (status IN ('present', 'absent', 'late')),
      marked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      UNIQUE(student_id, date)
    );

    CREATE TABLE IF NOT EXISTS grades (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      student_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      exam_type TEXT DEFAULT 'unit_test',
      marks_obtained REAL,
      total_marks REAL,
      grade_letter TEXT,
      exam_date TEXT,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS timetable (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')),
      period_number INTEGER NOT NULL,
      subject TEXT NOT NULL,
      teacher_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS school_websites (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT,
      icon_url TEXT,
      category TEXT DEFAULT 'General',
      added_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      handle TEXT,
      icon TEXT,
      display_order INTEGER DEFAULT 0,
      added_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS school_media (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      title TEXT NOT NULL,
      description TEXT,
      section TEXT NOT NULL CHECK (section IN ('gallery', 'downloads', 'homework', 'classwork', 'videos')),
      category TEXT DEFAULT 'General',
      event_date TEXT,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      file_data TEXT,
      file_blob BLOB,
      is_chunked INTEGER DEFAULT 0,
      chunk_size INTEGER DEFAULT 2097152,
      is_ready INTEGER DEFAULT 1,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS school_media_chunks (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      media_id TEXT REFERENCES school_media(id) ON DELETE CASCADE,
      chunk_index INTEGER NOT NULL,
      chunk_data BLOB NOT NULL,
      UNIQUE(media_id, chunk_index)
    );

    CREATE TABLE IF NOT EXISTS classwork (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      subject TEXT NOT NULL,
      topic TEXT NOT NULL,
      summary TEXT,
      work_date TEXT NOT NULL,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      attachment_id TEXT,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS school_videos (
      id TEXT PRIMARY KEY DEFAULT ${UUID_EXPR},
      title TEXT NOT NULL,
      url TEXT,
      media_id TEXT,
      video_date TEXT,
      description TEXT,
      class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
      added_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `);

  // Migrate existing users table if otp_verified or telegram_chat_id column is missing
  const userCols = db.prepare('PRAGMA table_info(users)').all();
  if (!userCols.some((c) => c.name === 'otp_verified')) {
    db.exec('ALTER TABLE users ADD COLUMN otp_verified INTEGER DEFAULT 0;');
    db.exec("UPDATE users SET otp_verified = 1 WHERE role = 'admin';");
  }
  if (!userCols.some((c) => c.name === 'telegram_chat_id')) {
    db.exec('ALTER TABLE users ADD COLUMN telegram_chat_id TEXT;');
  }

  const hwCols = db.prepare('PRAGMA table_info(homework)').all();
  if (!hwCols.some((c) => c.name === 'attachment_id')) {
    db.exec('ALTER TABLE homework ADD COLUMN attachment_id TEXT;');
  }

  const mediaCols = db.prepare('PRAGMA table_info(school_media)').all();
  if (!mediaCols.some((c) => c.name === 'file_blob')) {
    db.exec('ALTER TABLE school_media ADD COLUMN file_blob BLOB;');
  }
  if (!mediaCols.some((c) => c.name === 'is_chunked')) {
    db.exec('ALTER TABLE school_media ADD COLUMN is_chunked INTEGER DEFAULT 0;');
  }
  if (!mediaCols.some((c) => c.name === 'chunk_size')) {
    db.exec('ALTER TABLE school_media ADD COLUMN chunk_size INTEGER DEFAULT 2097152;');
  }
  if (!mediaCols.some((c) => c.name === 'is_ready')) {
    db.exec('ALTER TABLE school_media ADD COLUMN is_ready INTEGER DEFAULT 1;');
  }

  const vidCols = db.prepare('PRAGMA table_info(school_videos)').all();
  if (!vidCols.some((c) => c.name === 'media_id')) {
    db.exec('ALTER TABLE school_videos ADD COLUMN media_id TEXT;');
  }

  // Ensure Classes 1 to 12 exist
  let class10Id = null;
  for (let g = 1; g <= 12; g++) {
    const gradeStr = String(g);
    const existingClass = db.prepare('SELECT id FROM classes WHERE grade = ?1 LIMIT 1').get(gradeStr);
    if (existingClass) {
      if (g === 10) class10Id = existingClass.id;
    } else {
      const inserted = db
        .prepare("INSERT INTO classes (name, section, grade) VALUES (?1, 'A', ?2) RETURNING id")
        .get(`Class ${g}`, gradeStr);
      if (g === 10) class10Id = inserted.id;
    }
  }

  // Seed initial data only if users table is empty
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count === 0) {
    const admin = db
      .prepare("INSERT INTO users (name, phone, role, otp_verified) VALUES ('Admin', '8000850056', 'admin', 1) RETURNING id")
      .get();

    db.prepare(
      "INSERT INTO users (name, phone, role, class_id) VALUES ('Demo Student', '9876543210', 'student', ?1)"
    ).run(class10Id);

    const teacher = db
      .prepare(
        "INSERT INTO users (name, phone, role, subject) VALUES ('Demo Teacher', '9876543211', 'teacher', 'Mathematics') RETURNING id"
      )
      .get();

    db.prepare(
      "INSERT INTO users (name, phone, role, subject) VALUES ('Demo Coordinator', '9876543212', 'coordinator', 'Science')"
    ).run();

    db.prepare(
      "INSERT INTO users (name, phone, role) VALUES ('Demo Supervisor', '9876543213', 'supervisor')"
    ).run();

    db.prepare(
      `INSERT INTO school_websites (name, url, description, category, added_by)
       VALUES ('NCERT eBooks', 'https://ncert.nic.in/textbook.php', 'Official NCERT textbooks and study material', 'Library', ?1)`
    ).run(admin.id);

    db.prepare(
      `INSERT INTO social_links (platform, url, handle, display_order, added_by)
       VALUES ('YouTube', 'https://www.youtube.com', 'schoolofficial', 1, ?1)`
    ).run(admin.id);

    db.prepare(
      `INSERT INTO social_links (platform, url, handle, display_order, added_by)
       VALUES ('Instagram', 'https://www.instagram.com', 'schoolofficial', 2, ?1)`
    ).run(admin.id);

    db.prepare(
      `INSERT INTO timetable (class_id, day_of_week, period_number, subject, teacher_id, start_time, end_time)
       VALUES (?1, 'Monday', 1, 'Mathematics', ?2, '09:00', '09:45')`
    ).run(class10Id, teacher.id);
  }
}

module.exports = { initSqliteSchema };
