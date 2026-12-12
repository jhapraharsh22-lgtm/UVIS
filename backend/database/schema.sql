-- ============================================================
-- SCHOOL APP DATABASE SCHEMA
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- CLASSES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  section VARCHAR(10),
  grade VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- USERS TABLE (All roles: student, teacher, coordinator, supervisor, admin)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(15) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'coordinator', 'supervisor', 'admin')),
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  subject VARCHAR(100),          -- for teachers
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  otp_verified BOOLEAN DEFAULT false,
  telegram_chat_id VARCHAR(64),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- OTP TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS otp_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone VARCHAR(15) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- HOMEWORK TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS homework (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  subject VARCHAR(100) NOT NULL,
  due_date DATE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  attachment_id UUID,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- HOMEWORK SUBMISSIONS (student marks as done)
-- ============================================================
CREATE TABLE IF NOT EXISTS homework_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  homework_id UUID REFERENCES homework(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
  submitted_at TIMESTAMP,
  UNIQUE(homework_id, student_id)
);

-- ============================================================
-- ATTENDANCE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status VARCHAR(10) DEFAULT 'absent' CHECK (status IN ('present', 'absent', 'late')),
  marked_by UUID REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE(student_id, date)
);

-- ============================================================
-- GRADES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS grades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject VARCHAR(100) NOT NULL,
  exam_type VARCHAR(50) DEFAULT 'unit_test',
  marks_obtained NUMERIC(5,2),
  total_marks NUMERIC(5,2),
  grade_letter VARCHAR(5),
  exam_date DATE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- TIMETABLE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS timetable (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  day_of_week VARCHAR(10) NOT NULL CHECK (day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')),
  period_number INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL
);

-- ============================================================
-- SCHOOL WEBSITES (admin-approved links for students)
-- ============================================================
CREATE TABLE IF NOT EXISTS school_websites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  category VARCHAR(100) DEFAULT 'General',
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SOCIAL MEDIA LINKS (school's social accounts)
-- ============================================================
CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform VARCHAR(100) NOT NULL,
  url TEXT NOT NULL,
  handle VARCHAR(255),
  icon VARCHAR(100),
  display_order INT DEFAULT 0,
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SCHOOL MEDIA (Real Photos & PDFs for Gallery, Circulars, Homework)
-- ============================================================
CREATE TABLE IF NOT EXISTS school_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  section VARCHAR(30) NOT NULL CHECK (section IN ('gallery', 'downloads', 'homework', 'classwork', 'videos')),
  category VARCHAR(100) DEFAULT 'General',
  event_date VARCHAR(50),
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT NOT NULL,
  file_data TEXT,
  file_blob BYTEA,
  is_chunked BOOLEAN DEFAULT false,
  chunk_size INT DEFAULT 2097152,
  is_ready BOOLEAN DEFAULT true,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS school_media_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  media_id UUID REFERENCES school_media(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL,
  chunk_data BYTEA NOT NULL,
  UNIQUE(media_id, chunk_index)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_homework_class ON homework(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_grades_student ON grades(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_school_media_section ON school_media(section);
CREATE INDEX IF NOT EXISTS idx_media_chunks_media ON school_media_chunks(media_id, chunk_index);
CREATE INDEX IF NOT EXISTS idx_users_class_role ON users(class_id, role);
CREATE INDEX IF NOT EXISTS idx_hw_sub_hw_status ON homework_submissions(homework_id, status);
CREATE INDEX IF NOT EXISTS idx_grades_class ON grades(class_id);
CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetable(class_id, day_of_week, period_number);
CREATE INDEX IF NOT EXISTS idx_media_section_ready ON school_media(section, is_ready, class_id);
CREATE INDEX IF NOT EXISTS idx_videos_class ON school_videos(class_id);
CREATE INDEX IF NOT EXISTS idx_otp_logs_phone ON otp_logs(phone, created_at);

-- ============================================================
-- CLASSWORK TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS classwork (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject VARCHAR(100) NOT NULL,
  topic VARCHAR(255) NOT NULL,
  summary TEXT,
  work_date DATE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  attachment_id UUID,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SCHOOL VIDEOS TABLE (Video Gallery URLs)
-- ============================================================
CREATE TABLE IF NOT EXISTS school_videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  url TEXT,
  media_id UUID,
  video_date VARCHAR(50),
  description TEXT,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classwork_class ON classwork(class_id);

-- ============================================================
-- DEFAULT ADMIN USER
-- ============================================================
INSERT INTO users (name, phone, role, otp_verified)
VALUES ('Admin', '8000850056', 'admin', true)
ON CONFLICT (phone) DO NOTHING;
