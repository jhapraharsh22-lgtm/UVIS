# 🏫 School Management App

A full-stack school management system with role-based access, OTP authentication (MSG91), and a clean React UI.

## Roles
| Role | Access |
|---|---|
| **Student** | Homework, Attendance, Grades, Timetable, School Websites |
| **Teacher** | Classes, Assign Homework, Mark Attendance, Enter Grades |
| **Coordinator** | Same as Teacher + broader class access |
| **Supervisor** | Same as Coordinator + all classes |
| **Admin** | Full control — manage users, websites, social media |

---

## Setup

### 1. PostgreSQL Database
```bash
# Create database
createdb school_app

# Run schema
psql -d school_app -f backend/database/schema.sql
```

### 2. Backend
```bash
cd backend
npm install

# Copy and fill in your credentials
cp .env.example .env

# Start
npm run dev
```

**`.env` values to fill:**
- `DB_PASSWORD` — your Postgres password
- `JWT_SECRET` — any long random string
- `MSG91_AUTH_KEY` — from [MSG91 dashboard](https://msg91.com)
- `MSG91_TEMPLATE_ID` — OTP template ID from MSG91

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

App runs at: **http://localhost:5173**

---

## MSG91 OTP Setup (1-2 sec delivery)
1. Register at [msg91.com](https://msg91.com)
2. Create an **OTP template** (mention `##OTP##` in the message)
3. Copy `Auth Key` and `Template ID` → paste into `.env`

---

## Project Structure
```
school-app/
├── backend/
│   ├── src/
│   │   ├── config/db.js          ← PostgreSQL connection
│   │   ├── middleware/auth.js     ← JWT authentication
│   │   ├── middleware/roleCheck.js← Role-based access control
│   │   ├── routes/               ← auth, admin, student, teacher
│   │   ├── controllers/          ← Business logic
│   │   └── utils/msg91.js        ← OTP via MSG91
│   └── database/schema.sql       ← Full DB schema
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx          ← Phone OTP login
        │   ├── student/           ← Student pages
        │   ├── teacher/           ← Teacher pages
        │   └── admin/             ← Admin pages
        ├── components/
        │   ├── Sidebar.jsx        ← Role-based sidebar + social links
        │   └── AppLayout.jsx      ← Main layout wrapper
        └── context/AuthContext.jsx← Auth state management
```

---

## Default Admin
Phone: `9999999999` (set in schema.sql — change before production!)
