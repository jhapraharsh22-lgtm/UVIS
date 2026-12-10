import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  X,
  Plus,
  Trash2,
  Bus,
  Cake,
  CalendarClock,
  Film,
  ClipboardList,
  Image,
  CreditCard,
  Users,
  School,
  ExternalLink,
} from 'lucide-react';
import UserManagement from '../../pages/admin/UserManagement';
import ClassManagement from '../../pages/admin/ClassManagement';
import WebsiteManagement from '../../pages/admin/WebsiteManagement';
import SocialMediaManagement from '../../pages/admin/SocialMediaManagement';
import OtpSettings from '../../pages/admin/OtpSettings';
import HomeworkManagement from '../../pages/teacher/HomeworkManagement';
import AttendanceManagement from '../../pages/teacher/AttendanceManagement';
import GradesManagement from '../../pages/teacher/GradesManagement';
import TimetableManagement from '../../pages/teacher/TimetableManagement';

const MODULE_TITLES = {
  academic: 'Academic Management',
  'staff-attendance': 'Staff Attendance (Teacher / Coordinator / Supervisor)',
  'e-learning-library': 'E-Learning Library & School Websites',
  admission: 'Admission & User Directory',
  fees: 'Fees Management',
  transport: 'Transport & Bus Routes',
  'leave-management': 'Leave Management',
  'birthday-calendar': 'Birthday Calendar',
  'school-calendar': 'School Calendar',
  'video-gallery': 'Video Gallery',
  ptm: 'Parent-Teacher Meeting (PTM)',
  'event-gallery': 'Event Gallery',
  'student-attendance': 'Student Attendance',
  'school-strength': 'School Strength',
  'social-media': 'Social Media Links',
  'otp-settings': 'OTP Registration & SMS Setup',
};

function useLocalList(key, initial) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  const save = (next) => {
    setItems(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };
  return [items, save];
}

export function AdminModuleViews({
  moduleId,
  users,
  classes,
  isAdmin,
  onBack,
  onOpenModule,
  onRefreshData,
}) {
  const [academicTab, setAcademicTab] = useState('homework');
  const [staffDate, setStaffDate] = useState(new Date().toISOString().split('T')[0]);
  const [staffStatus, setStaffStatus] = useLocalList('admin_staff_attendance', {});

  const [feesList, setFeesList] = useLocalList('admin_fees', [
    { id: 'f1', student: 'Demo Student', title: 'Q3 Tuition Fee', amount: 11200, dueDate: '15 Dec 2026', status: 'Pending' },
    { id: 'f2', student: 'Demo Student', title: 'Q2 Tuition & Lab Fee', amount: 12000, dueDate: '10 Jul 2026', status: 'Paid' },
  ]);
  const [feeForm, setFeeForm] = useState({ student: '', title: '', amount: '', dueDate: '' });

  const [routes, setRoutes] = useLocalList('admin_transport', [
    { id: 'r1', busNumber: 'DL-1P-4821 (Bus #07)', route: 'East Corridor — Lotus Enclave', driver: 'Mr. Ramesh Yadav', phone: '9811277890' },
  ]);
  const [routeForm, setRouteForm] = useState({ busNumber: '', route: '', driver: '', phone: '' });

  const [leaves, setLeaves] = useLocalList('admin_leaves', [
    { id: 'l1', name: 'Demo Student', role: 'Student', dates: '10 Dec – 11 Dec', reason: 'Family function', status: 'Pending' },
    { id: 'l2', name: 'Demo Teacher', role: 'Teacher', dates: '04 Dec', reason: 'Medical checkup', status: 'Approved' },
  ]);

  const [birthdays, setBirthdays] = useLocalList('admin_birthdays', [
    { id: 'b1', name: 'Demo Student', role: 'Student (Class 10 A)', date: '14 Dec' },
    { id: 'b2', name: 'Demo Teacher', role: 'Teacher (Mathematics)', date: '22 Dec' },
  ]);
  const [bdayForm, setBdayForm] = useState({ name: '', role: '', date: '' });

  const [events, setEvents] = useLocalList('admin_calendar', [
    { id: 'c1', date: '12 Dec 2026', title: 'Term-1 PTM', category: 'Academic' },
    { id: 'c2', date: '20 Dec 2026', title: 'Annual Cultural Day', category: 'Event' },
    { id: 'c3', date: '25 Dec 2026', title: 'Christmas Holiday', category: 'Holiday' },
  ]);
  const [eventForm, setEventForm] = useState({ date: '', title: '', category: 'Event' });

  const [videos, setVideos] = useLocalList('admin_videos', [
    { id: 'v1', title: 'Annual Science Exhibition Highlights', url: 'https://www.youtube.com', date: 'Nov 2026' },
    { id: 'v2', title: 'Morning Assembly & Sports Meet', url: 'https://www.youtube.com', date: 'Oct 2026' },
  ]);
  const [videoForm, setVideoForm] = useState({ title: '', url: '', date: '' });

  const [ptms, setPtms] = useLocalList('admin_ptm', [
    { id: 'p1', className: 'Class 10 A', teacher: 'Demo Teacher', date: '12 Dec 2026', time: '10:00 AM – 01:00 PM', venue: 'Room 204' },
  ]);
  const [ptmForm, setPtmForm] = useState({ className: '', teacher: '', date: '', time: '', venue: '' });

  const [albums, setAlbums] = useLocalList('admin_gallery', [
    { id: 'g1', title: 'Science Exhibition 2026', date: 'Sep 2026', photos: 24 },
    { id: 'g2', title: 'Independence Day Celebration', date: 'Aug 2026', photos: 38 },
    { id: 'g3', title: 'Inter-House Basketball Finals', date: 'Aug 2026', photos: 18 },
  ]);
  const [albumForm, setAlbumForm] = useState({ title: '', date: '', photos: '' });

  const staffList = users.filter((u) => ['teacher', 'coordinator', 'supervisor'].includes(u.role));
  const studentList = users.filter((u) => u.role === 'student');

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} className="admin-btn-ghost">
            <ArrowLeft size={16} />
            <span>Back to Dashboard</span>
          </button>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F2942' }}>
            {MODULE_TITLES[moduleId] || 'Module'}
          </h2>
        </div>
      </div>

      {/* 1. ACADEMIC */}
      {moduleId === 'academic' && (
        <div className="admin-panel-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18, borderBottom: '1px solid #E5E7EB', paddingBottom: 12 }}>
            {[
              { id: 'homework', label: 'Homework' },
              { id: 'timetable', label: 'Timetable' },
              { id: 'grades', label: 'Grades / Marks' },
              ...(isAdmin ? [{ id: 'classes', label: 'Classes' }] : []),
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setAcademicTab(t.id)}
                className={academicTab === t.id ? 'admin-btn-navy' : 'admin-btn-outline'}
              >
                {t.label}
              </button>
            ))}
          </div>
          {academicTab === 'homework' && <HomeworkManagement />}
          {academicTab === 'timetable' && <TimetableManagement />}
          {academicTab === 'grades' && <GradesManagement />}
          {academicTab === 'classes' && isAdmin && <ClassManagement />}
        </div>
      )}

      {/* 2. STAFF ATTENDANCE (TEACHER COLUMN) */}
      {moduleId === 'staff-attendance' && (
        <div className="admin-panel-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Teacher, Coordinator &amp; Supervisor Attendance</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Mark daily attendance for teaching &amp; oversight staff.</p>
            </div>
            <input
              type="date"
              value={staffDate}
              onChange={(e) => setStaffDate(e.target.value)}
              className="admin-input"
              style={{ width: 'auto' }}
            />
          </div>

          {staffList.length === 0 ? (
            <p style={{ color: '#64748B' }}>
              No teachers, coordinators, or supervisors added yet. Add them under <strong>Admission / Users</strong>.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {staffList.map((s) => {
                const key = `${staffDate}:${s.id}`;
                const current = staffStatus[key] || 'present';
                return (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: '1px solid #E5E7EB',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{s.name}</div>
                      <div style={{ fontSize: 12.5, color: '#64748B', textTransform: 'capitalize' }}>
                        {s.role}{s.subject ? ` • ${s.subject}` : ''} • {s.phone}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['present', 'absent', 'leave'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setStaffStatus({ ...staffStatus, [key]: st })}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 8,
                            border: '1px solid',
                            borderColor: current === st ? '#0E4268' : '#D1D5DB',
                            background: current === st ? '#0E4268' : '#FFFFFF',
                            color: current === st ? '#FFFFFF' : '#374151',
                            fontSize: 12.5,
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            cursor: 'pointer',
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. E-LEARNING LIBRARY (SCHOOL WEBSITES) */}
      {moduleId === 'e-learning-library' && (
        <div className="admin-panel-card">
          {isAdmin ? (
            <WebsiteManagement />
          ) : (
            <p style={{ color: '#64748B' }}>Only Admin can add or remove E-Learning Library &amp; School Websites.</p>
          )}
        </div>
      )}

      {/* 4. ADMISSION (USER MANAGEMENT) */}
      {moduleId === 'admission' && (
        <div className="admin-panel-card">
          {isAdmin ? (
            <UserManagement />
          ) : (
            <p style={{ color: '#64748B' }}>Only Admin can add or manage admissions and staff accounts.</p>
          )}
        </div>
      )}

      {/* 5. FEES */}
      {moduleId === 'fees' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 18 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!feeForm.student || !feeForm.title || !feeForm.amount) return;
              setFeesList([{ id: `f-${Date.now()}`, ...feeForm, amount: Number(feeForm.amount), status: 'Pending' }, ...feesList]);
              setFeeForm({ student: '', title: '', amount: '', dueDate: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Student Name" value={feeForm.student} onChange={(e) => setFeeForm({ ...feeForm, student: e.target.value })} className="admin-input" />
            <input required placeholder="Fee Title" value={feeForm.title} onChange={(e) => setFeeForm({ ...feeForm, title: e.target.value })} className="admin-input" />
            <input required type="number" placeholder="Amount (₹)" value={feeForm.amount} onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })} className="admin-input" />
            <input placeholder="Due Date (e.g. 15 Dec)" value={feeForm.dueDate} onChange={(e) => setFeeForm({ ...feeForm, dueDate: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Fee</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {feesList.map((f) => (
              <div key={f.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{f.student} — {f.title}</div>
                  <div style={{ fontSize: 12.5, color: '#64748B' }}>Due: {f.dueDate || 'TBA'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>₹{Number(f.amount).toLocaleString('en-IN')}</strong>
                  <button
                    onClick={() => setFeesList(feesList.map((x) => (x.id === f.id ? { ...x, status: x.status === 'Paid' ? 'Pending' : 'Paid' } : x)))}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: 12,
                      background: f.status === 'Paid' ? '#DCFCE7' : '#FEF3C7',
                      color: f.status === 'Paid' ? '#15803D' : '#B45309',
                    }}
                  >
                    {f.status}
                  </button>
                  <button onClick={() => setFeesList(feesList.filter((x) => x.id !== f.id))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TRANSPORT */}
      {moduleId === 'transport' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 18 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRoutes([{ id: `r-${Date.now()}`, ...routeForm }, ...routes]);
              setRouteForm({ busNumber: '', route: '', driver: '', phone: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Bus Number" value={routeForm.busNumber} onChange={(e) => setRouteForm({ ...routeForm, busNumber: e.target.value })} className="admin-input" />
            <input required placeholder="Route / Area" value={routeForm.route} onChange={(e) => setRouteForm({ ...routeForm, route: e.target.value })} className="admin-input" />
            <input required placeholder="Driver Name" value={routeForm.driver} onChange={(e) => setRouteForm({ ...routeForm, driver: e.target.value })} className="admin-input" />
            <input required placeholder="Driver Phone" value={routeForm.phone} onChange={(e) => setRouteForm({ ...routeForm, phone: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Bus</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {routes.map((r) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Bus size={22} color="#0E4268" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.busNumber} — {r.route}</div>
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>Driver: {r.driver} • {r.phone}</div>
                  </div>
                </div>
                <button onClick={() => setRoutes(routes.filter((x) => x.id !== r.id))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. LEAVE MANAGEMENT */}
      {moduleId === 'leave-management' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Leave Requests</h3>
          {leaves.map((lv) => (
            <div key={lv.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{lv.name} ({lv.role})</div>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>{lv.dates} • {lv.reason}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    background: lv.status === 'Approved' ? '#DCFCE7' : lv.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7',
                    color: lv.status === 'Approved' ? '#15803D' : lv.status === 'Rejected' ? '#DC2626' : '#B45309',
                  }}
                >
                  {lv.status}
                </span>
                <button onClick={() => setLeaves(leaves.map((x) => (x.id === lv.id ? { ...x, status: 'Approved' } : x)))} className="admin-btn-outline" style={{ padding: 6, color: '#16A34A' }} title="Approve">
                  <Check size={14} />
                </button>
                <button onClick={() => setLeaves(leaves.map((x) => (x.id === lv.id ? { ...x, status: 'Rejected' } : x)))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }} title="Reject">
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 8. BIRTHDAY CALENDAR */}
      {moduleId === 'birthday-calendar' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBirthdays([{ id: `b-${Date.now()}`, ...bdayForm }, ...birthdays]);
              setBdayForm({ name: '', role: '', date: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Name" value={bdayForm.name} onChange={(e) => setBdayForm({ ...bdayForm, name: e.target.value })} className="admin-input" />
            <input required placeholder="Class / Role" value={bdayForm.role} onChange={(e) => setBdayForm({ ...bdayForm, role: e.target.value })} className="admin-input" />
            <input required placeholder="Date (e.g. 18 Dec)" value={bdayForm.date} onChange={(e) => setBdayForm({ ...bdayForm, date: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Birthday</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {birthdays.map((b) => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Cake size={22} color="#DB2777" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{b.name}</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>{b.role} • {b.date}</div>
                  </div>
                </div>
                <button onClick={() => setBirthdays(birthdays.filter((x) => x.id !== b.id))} className="admin-btn-outline" style={{ padding: 5, color: '#DC2626' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. SCHOOL CALENDAR */}
      {moduleId === 'school-calendar' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setEvents([{ id: `c-${Date.now()}`, ...eventForm }, ...events]);
              setEventForm({ date: '', title: '', category: 'Event' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Date (e.g. 26 Jan 2027)" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className="admin-input" />
            <input required placeholder="Event / Holiday Name" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} className="admin-input" />
            <select value={eventForm.category} onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })} className="admin-input">
              <option>Event</option>
              <option>Holiday</option>
              <option>Academic</option>
              <option>Exam</option>
            </select>
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Event</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {events.map((ev) => (
              <div key={ev.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CalendarClock size={20} color="#0E4268" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{ev.title}</div>
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>{ev.date} • {ev.category}</div>
                  </div>
                </div>
                <button onClick={() => setEvents(events.filter((x) => x.id !== ev.id))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10. VIDEO GALLERY */}
      {moduleId === 'video-gallery' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setVideos([{ id: `v-${Date.now()}`, ...videoForm }, ...videos]);
              setVideoForm({ title: '', url: '', date: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Video Title" value={videoForm.title} onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })} className="admin-input" />
            <input required type="url" placeholder="Video URL (YouTube, etc.)" value={videoForm.url} onChange={(e) => setVideoForm({ ...videoForm, url: e.target.value })} className="admin-input" />
            <input placeholder="Date (e.g. Dec 2026)" value={videoForm.date} onChange={(e) => setVideoForm({ ...videoForm, date: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Video</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {videos.map((v) => (
              <div key={v.id} style={{ padding: 14, borderRadius: 12, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Film size={22} color="#0E4268" />
                  <div>
                    <a href={v.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: '#0E4268', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {v.title} <ExternalLink size={12} />
                    </a>
                    <div style={{ fontSize: 12, color: '#64748B' }}>{v.date || 'School Video'}</div>
                  </div>
                </div>
                <button onClick={() => setVideos(videos.filter((x) => x.id !== v.id))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. PTM */}
      {moduleId === 'ptm' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPtms([{ id: `p-${Date.now()}`, ...ptmForm }, ...ptms]);
              setPtmForm({ className: '', teacher: '', date: '', time: '', venue: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Class (e.g. Class 10 A)" value={ptmForm.className} onChange={(e) => setPtmForm({ ...ptmForm, className: e.target.value })} className="admin-input" />
            <input required placeholder="Teacher" value={ptmForm.teacher} onChange={(e) => setPtmForm({ ...ptmForm, teacher: e.target.value })} className="admin-input" />
            <input required placeholder="Date" value={ptmForm.date} onChange={(e) => setPtmForm({ ...ptmForm, date: e.target.value })} className="admin-input" />
            <input required placeholder="Time Slot" value={ptmForm.time} onChange={(e) => setPtmForm({ ...ptmForm, time: e.target.value })} className="admin-input" />
            <input placeholder="Room / Venue" value={ptmForm.venue} onChange={(e) => setPtmForm({ ...ptmForm, venue: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Schedule PTM</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {ptms.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ClipboardList size={20} color="#0E4268" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.className} — {p.teacher}</div>
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>{p.date} • {p.time} {p.venue ? `• ${p.venue}` : ''}</div>
                  </div>
                </div>
                <button onClick={() => setPtms(ptms.filter((x) => x.id !== p.id))} className="admin-btn-outline" style={{ padding: 6, color: '#DC2626' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12. EVENT GALLERY */}
      {moduleId === 'event-gallery' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAlbums([{ id: `g-${Date.now()}`, ...albumForm, photos: Number(albumForm.photos) || 10 }, ...albums]);
              setAlbumForm({ title: '', date: '', photos: '' });
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}
          >
            <input required placeholder="Album Title" value={albumForm.title} onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })} className="admin-input" />
            <input required placeholder="Date (e.g. Dec 2026)" value={albumForm.date} onChange={(e) => setAlbumForm({ ...albumForm, date: e.target.value })} className="admin-input" />
            <input type="number" placeholder="Photo Count" value={albumForm.photos} onChange={(e) => setAlbumForm({ ...albumForm, photos: e.target.value })} className="admin-input" />
            <button type="submit" className="admin-btn-navy"><Plus size={15} /> Add Album</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 12 }}>
            {albums.map((a) => (
              <div key={a.id} style={{ padding: 16, borderRadius: 12, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Image size={22} color="#0E4268" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{a.title}</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>{a.date} • {a.photos} photos</div>
                  </div>
                </div>
                <button onClick={() => setAlbums(albums.filter((x) => x.id !== a.id))} className="admin-btn-outline" style={{ padding: 5, color: '#DC2626' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 13. STUDENT ATTENDANCE */}
      {moduleId === 'student-attendance' && (
        <div className="admin-panel-card">
          <AttendanceManagement />
        </div>
      )}

      {/* 14. SCHOOL STRENGTH */}
      {moduleId === 'school-strength' && (
        <div className="admin-panel-card" style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            {[
              { label: 'Total Students', count: studentList.length, bg: '#DCFCE7', color: '#15803D' },
              { label: 'Teachers', count: users.filter((u) => u.role === 'teacher').length, bg: '#DBEAFE', color: '#1D4ED8' },
              { label: 'Coordinators', count: users.filter((u) => u.role === 'coordinator').length, bg: '#F3E8FF', color: '#7E22CE' },
              { label: 'Supervisors', count: users.filter((u) => u.role === 'supervisor').length, bg: '#FFEDD5', color: '#C2410C' },
              { label: 'Total Classes', count: classes.length, bg: '#E0F2FE', color: '#0369A1' },
            ].map((stat) => (
              <div key={stat.label} style={{ padding: 16, borderRadius: 14, background: stat.bg, color: stat.color }}>
                <div style={{ fontSize: 28, fontWeight: 800 }}>{stat.count}</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <School size={19} color="#0E4268" />
              Class-wise Student Strength
            </h3>
            {classes.length === 0 ? (
              <p style={{ color: '#64748B' }}>No classes added yet.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                {classes.map((c) => (
                  <div key={c.id} style={{ padding: 14, borderRadius: 12, border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{c.name} {c.section || ''}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{c.grade ? `Grade ${c.grade}` : 'Class'}</div>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 16, color: '#0E4268' }}>{c.student_count ?? 0}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isAdmin && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => onOpenModule('admission')} className="admin-btn-navy">
                <Users size={15} /> Manage Students &amp; Staff
              </button>
              <button onClick={() => { onRefreshData(); }} className="admin-btn-outline">
                Refresh Counts
              </button>
            </div>
          )}
        </div>
      )}

      {/* SOCIAL MEDIA COLUMN */}
      {moduleId === 'social-media' && (
        <div className="admin-panel-card">
          {isAdmin ? (
            <SocialMediaManagement onChanged={onRefreshData} />
          ) : (
            <p style={{ color: '#64748B' }}>Only Admin can edit school social media links.</p>
          )}
        </div>
      )}

      {/* OTP SMS SETUP */}
      {moduleId === 'otp-settings' && (
        <div className="admin-panel-card">
          {isAdmin ? (
            <OtpSettings />
          ) : (
            <p style={{ color: '#64748B' }}>Only Admin can configure MSG91 OTP settings.</p>
          )}
        </div>
      )}
    </div>
  );
}
