const fs = require('fs');
const path = require('path');
require('dotenv').config();

const hasPgUrl = Boolean(process.env.DATABASE_URL);
const hasPgPassword = Boolean(process.env.DB_PASSWORD && process.env.DB_PASSWORD !== 'your_password');
const useSqlite = process.env.DB_CLIENT === 'sqlite' || (!hasPgUrl && !hasPgPassword);

let dbExport;

if (useSqlite) {
  const { DatabaseSync } = require('node:sqlite');
  const { initSqliteSchema } = require('../../database/sqliteSchema');

  const dbPath = process.env.SQLITE_PATH || path.join(__dirname, '../../database/school_app.db');
  const sqlite = new DatabaseSync(dbPath);
  initSqliteSchema(sqlite);
  console.log(`✅ Connected to local SQLite database (${dbPath})`);

  function normalizeSql(sql) {
    return sql
      .replace(/\$(\d+)/g, '?$1')
      .replace(/::\w+/g, '')
      .replace(/\bNOW\(\)/gi, "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
  }

  function normalizeParam(val) {
    if (val === undefined) return null;
    if (val instanceof Date) return val.toISOString();
    if (typeof val === 'boolean') return val ? 1 : 0;
    return val;
  }

  dbExport = {
    async query(sql, params = []) {
      const normalizedSql = normalizeSql(sql).trim();
      const bound = params.map(normalizeParam);
      try {
        const stmt = sqlite.prepare(normalizedSql);
        const upper = normalizedSql.toUpperCase();
        const returnsRows =
          upper.startsWith('SELECT') ||
          upper.startsWith('WITH') ||
          /\bRETURNING\b/i.test(normalizedSql);

        if (returnsRows) {
          const rows = stmt.all(...bound).map((r) => ({ ...r }));
          return { rows, rowCount: rows.length };
        }
        const info = stmt.run(...bound);
        return { rows: [], rowCount: Number(info.changes || 0) };
      } catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed')) {
          err.code = '23505';
        }
        throw err;
      }
    },
  };
} else {
  const { Pool } = require('pg');
  const poolConfig = hasPgUrl
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.PGSSL === 'false' ? false : { rejectUnauthorized: false },
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 20000,
        statement_timeout: 30000,
        max: 25,
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'school_app',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        keepAlive: true,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 20000,
        statement_timeout: 30000,
        max: 25,
      };

  const pool = new Pool(poolConfig);

  pool.on('error', (err) => {
    console.error('❌ PostgreSQL error:', err);
  });

  // Auto-initialize PostgreSQL schema & Classes 1-12 if tables don't exist yet
  const initPromise = (async () => {
    try {
      const schemaSql = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
      await pool.query(schemaSql);
      await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_verified BOOLEAN DEFAULT false');
      await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(64)');
      await pool.query('ALTER TABLE homework ADD COLUMN IF NOT EXISTS attachment_id UUID');
      await pool.query('ALTER TABLE school_media DROP CONSTRAINT IF EXISTS school_media_section_check');
      await pool.query("ALTER TABLE school_media ADD CONSTRAINT school_media_section_check CHECK (section IN ('gallery', 'downloads', 'homework', 'classwork', 'videos'))");
      await pool.query('ALTER TABLE school_media ADD COLUMN IF NOT EXISTS file_blob BYTEA');
      await pool.query('ALTER TABLE school_media ADD COLUMN IF NOT EXISTS is_chunked BOOLEAN DEFAULT false');
      await pool.query('ALTER TABLE school_media ADD COLUMN IF NOT EXISTS chunk_size INT DEFAULT 2097152');
      await pool.query('ALTER TABLE school_media ADD COLUMN IF NOT EXISTS is_ready BOOLEAN DEFAULT true');
      await pool.query('ALTER TABLE school_media ALTER COLUMN file_data DROP NOT NULL');
      await pool.query('ALTER TABLE school_videos ADD COLUMN IF NOT EXISTS media_id UUID');
      await pool.query('ALTER TABLE school_videos ALTER COLUMN url DROP NOT NULL');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_users_class_role ON users(class_id, role)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_hw_sub_hw_status ON homework_submissions(homework_id, status)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_grades_class ON grades(class_id)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetable(class_id, day_of_week, period_number)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_media_section_ready ON school_media(section, is_ready, class_id)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_videos_class ON school_videos(class_id)');
      await pool.query('CREATE INDEX IF NOT EXISTS idx_otp_logs_phone ON otp_logs(phone, created_at)');

      for (let g = 1; g <= 12; g++) {
        const gradeStr = String(g);
        const existing = await pool.query('SELECT id FROM classes WHERE grade = $1 LIMIT 1', [gradeStr]);
        if (!existing.rows.length) {
          await pool.query("INSERT INTO classes (name, section, grade) VALUES ($1, 'A', $2)", [
            `Class ${g}`,
            gradeStr,
          ]);
        }
      }
      console.log('✅ Connected & verified PostgreSQL schema');
    } catch (err) {
      console.error('⚠️ PostgreSQL schema init error:', err.message);
    }
  })();

  dbExport = {
    async query(text, params) {
      await initPromise;
      try {
        return await pool.query(text, params);
      } catch (err) {
        if (err && /Connection terminated|ECONNRESET|ETIMEDOUT|Client has encountered a connection error/i.test(err.message || '')) {
          return pool.query(text, params);
        }
        throw err;
      }
    },
  };
}

module.exports = dbExport;
