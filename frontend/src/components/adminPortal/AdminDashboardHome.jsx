import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Calendar,
  Users,
  Check,
  BarChart2,
  CalendarDays,
  UserPlus,
  UserMinus,
  ShieldPlus,
  Zap,
  ArrowRight,
  ChevronDown,
  BookOpen,
  Trash2,
  Link2,
  X,
  Search,
} from 'lucide-react';
import api from '../../api/axios';

const ALL_ROLES = ['student', 'teacher', 'coordinator', 'supervisor', 'admin'];

function AttendanceAreaChart({ dataPoints }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const width = 560;
  const height = 185;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const coords = dataPoints.map((val, idx) => {
    const x = padLeft + (idx * plotW) / (dataPoints.length - 1);
    const y = padTop + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;
    return { x, y, val, day: days[idx] };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs>
        <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B5DA8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1B5DA8" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 25, 50, 75, 100].map((tick) => {
        const y = padTop + plotH - (tick / 100) * plotH;
        return (
          <g key={tick}>
            <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#E8EFF7" strokeWidth="1" />
            <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
              {tick}%
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill="url(#attFill)" />
      <path d={linePath} fill="none" stroke="#1B5DA8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

      {coords.map((p) => (
        <g key={p.day}>
          <circle cx={p.x} cy={p.y} r="4.2" fill="#1B5DA8" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={p.x} y={height - 6} textAnchor="middle" fontSize="11.5" fill="#64748B" fontWeight="500">
            {p.day}
          </text>
        </g>
      ))}
    </svg>
  );
}

function formatIndianCurrencyShort(amount) {
  if (!amount) return '₹0';
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function SchoolCrestLogo() {
  return (
    <svg width="58" height="46" viewBox="0 0 64 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 40C10 34 8 23 13 13M19 42C13 37 12 27 16 18" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M48 40C54 34 56 23 51 13M45 42C51 37 52 27 48 18" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22 44C27 46 37 46 42 44" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="21" y="9" width="22" height="24" rx="2.5" stroke="#FFFFFF" strokeWidth="1.8" />
      <path d="M24 14h6.5v13H24V14zM33.5 14H40v13h-6.5V14z" stroke="#FFFFFF" strokeWidth="1.4" />
      <path d="M26 17h3M26 20h3M35 17h3M35 20h3" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function AdminDashboardHome({ user, users, classes, isAdmin, onOpenModule, onRefreshData }) {
  const [weekRange, setWeekRange] = useState('this');
  const [addModalRole, setAddModalRole] = useState(null); // null | 'student' | 'teacher' | ...
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [removeSearch, setRemoveSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'student', class_id: '', subject: '' });

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const students = users.filter((u) => u.role === 'student');
  const teachingStaff = users.filter((u) => ['teacher', 'coordinator', 'supervisor'].includes(u.role));

  let feesCollected = 0;
  try {
    const savedFees = JSON.parse(localStorage.getItem('admin_fees') || '[]');
    feesCollected = savedFees
      .filter((f) => f.status === 'Paid')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  } catch {
    feesCollected = 0;
  }

  let upcomingEvents = [
    { id: 'e1', day: '12', month: 'Dec', title: 'PTM' },
    { id: 'e2', day: '18', month: 'Dec', title: 'Annual Day' },
    { id: 'e3', day: '24', month: 'Dec', title: 'Winter Break' },
  ];
  try {
    const savedCal = JSON.parse(localStorage.getItem('admin_calendar') || '[]');
    if (savedCal.length > 0) {
      upcomingEvents = savedCal.slice(0, 3).map((ev) => {
        const parts = String(ev.date || '').trim().split(/\s+/);
        return {
          id: ev.id,
          day: parts[0] || '12',
          month: parts[1] || 'Dec',
          title: ev.title,
        };
      });
    }
  } catch {
    // keep defaults
  }

  const weeklySeries =
    weekRange === 'this' ? [80, 90, 98, 82, 95, 90, 98] : [76, 85, 88, 91, 87, 84, 92];

  const openAddModal = (defaultRole) => {
    setForm({
      name: '',
      phone: '',
      role: defaultRole,
      class_id: defaultRole === 'student' && classes[0] ? classes[0].id : '',
      subject: '',
    });
    setAddModalRole(defaultRole);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/users', {
        ...form,
        class_id: form.role !== 'admin' ? form.class_id || null : null,
        subject: ['teacher', 'coordinator', 'supervisor'].includes(form.role) ? form.subject || null : null,
      });
      toast.success(`${form.role.charAt(0).toUpperCase() + form.role.slice(1)} added! They can now register with OTP.`);
      setAddModalRole(null);
      onRefreshData?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveStudent = async (id, name) => {
    if (!window.confirm(`Remove student "${name}"?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success(`${name} removed`);
      onRefreshData?.();
    } catch {
      toast.error('Failed to remove student');
    }
  };

  const filteredStudentsForRemove = students.filter((s) =>
    removeSearch
      ? s.name.toLowerCase().includes(removeSearch.toLowerCase()) || s.phone.includes(removeSearch)
      : true
  );

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#0F2942', letterSpacing: '-0.02em' }}>
          Welcome back, {user?.name || 'Admin'}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 6, fontSize: 13.5, color: '#4B6278', fontWeight: 500 }}>
          <Calendar size={15} color="#4B6278" />
          <span>{todayLabel}</span>
        </div>
      </div>

      {/* Row 1: 4 Stat Cards */}
      <div className="admin-stats-grid">
        <button className="admin-stat-card" onClick={() => onOpenModule('school-strength')}>
          <div className="admin-stat-circle">
            <Users size={24} color="#17528C" />
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#5A7086', fontWeight: 500 }}>Total Students</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0F2942', lineHeight: 1.15, marginTop: 2 }}>
              {students.length}
            </div>
          </div>
        </button>

        <button className="admin-stat-card" onClick={() => onOpenModule('staff-attendance')}>
          <div className="admin-stat-circle">
            <BookOpen size={24} color="#17528C" />
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#5A7086', fontWeight: 500 }}>Teaching Staff</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0F2942', lineHeight: 1.15, marginTop: 2 }}>
              {teachingStaff.length}
            </div>
          </div>
        </button>

        <button className="admin-stat-card" onClick={() => onOpenModule('student-attendance')}>
          <div className="admin-stat-circle">
            <Check size={24} color="#17528C" strokeWidth={2.8} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#5A7086', fontWeight: 500 }}>Attendance Today</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0F2942', lineHeight: 1.15, marginTop: 2 }}>
              94.6%
            </div>
          </div>
        </button>

        <button className="admin-stat-card" onClick={() => onOpenModule('fees')}>
          <div className="admin-stat-circle">
            <span style={{ fontSize: 24, fontWeight: 800, color: '#17528C' }}>₹</span>
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#5A7086', fontWeight: 500 }}>Fees Collected</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0F2942', lineHeight: 1.15, marginTop: 2 }}>
              {formatIndianCurrencyShort(feesCollected)}
            </div>
          </div>
        </button>
      </div>

      {/* Row 2: Attendance Chart + Upcoming Events */}
      <div className="admin-mid-grid">
        <section className="admin-card">
          <div className="admin-section-head">
            <h3 className="admin-section-title">
              <BarChart2 size={18} color="#17528C" />
              <span>Student Attendance</span>
            </h3>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <select
                value={weekRange}
                onChange={(e) => setWeekRange(e.target.value)}
                className="admin-pill-btn"
                style={{ appearance: 'none', paddingRight: 26 }}
              >
                <option value="this">This Week</option>
                <option value="last">Last Week</option>
              </select>
              <ChevronDown size={14} color="#4B6278" style={{ position: 'absolute', right: 8, pointerEvents: 'none' }} />
            </div>
          </div>
          <AttendanceAreaChart dataPoints={weeklySeries} />
        </section>

        <section className="admin-card">
          <div className="admin-section-head">
            <h3 className="admin-section-title">
              <CalendarDays size={18} color="#17528C" />
              <span>Upcoming Events</span>
            </h3>
            <button className="admin-pill-btn" onClick={() => onOpenModule('school-calendar')}>
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcomingEvents.map((ev) => (
              <button key={ev.id} className="admin-event-row" onClick={() => onOpenModule('school-calendar')}>
                <div className="admin-event-date">
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{ev.day}</span>
                  <span style={{ fontSize: 11, fontWeight: 600 }}>{ev.month}</span>
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0F2942' }}>{ev.title}</div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: Students / Recent Admissions (with Add & Remove) + Quick Actions */}
      <div className="admin-bottom-grid">
        <section className="admin-card">
          <div className="admin-section-head">
            <h3 className="admin-section-title">
              <UserPlus size={18} color="#17528C" />
              <span>Students &amp; Admissions</span>
            </h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {isAdmin && (
                <button className="admin-pill-btn" style={{ background: '#0F4168', color: '#FFFFFF', borderColor: '#0F4168' }} onClick={() => openAddModal('student')}>
                  <span>+ Add Student</span>
                </button>
              )}
              <button className="admin-pill-btn" onClick={() => onOpenModule('admission')}>
                <span>View All</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ background: '#F4F7FB', color: '#334E68', textAlign: 'left' }}>
                  <th style={{ padding: '9px 12px', borderRadius: '8px 0 0 8px', fontWeight: 700 }}>Student</th>
                  <th style={{ padding: '9px 12px', fontWeight: 700 }}>Class</th>
                  <th style={{ padding: '9px 12px', fontWeight: 700 }}>OTP Status</th>
                  {isAdmin && (
                    <th style={{ padding: '9px 12px', borderRadius: '0 8px 8px 0', fontWeight: 700, textAlign: 'right' }}>
                      Remove
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 4 : 3} style={{ padding: '20px 12px', textAlign: 'center', color: '#64748B' }}>
                      No students added yet. Click "+ Add Student" to add one.
                    </td>
                  </tr>
                ) : (
                  students.slice(0, 5).map((st) => {
                    const clsLabel = st.class_name ? `${st.class_name} ${st.section || ''}`.trim() : 'Unassigned';
                    const otpVerified = Boolean(st.otp_verified);
                    return (
                      <tr key={st.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0F2942' }}>
                          <div>{st.name}</div>
                          <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 400 }}>{st.phone}</div>
                        </td>
                        <td style={{ padding: '10px 12px', color: '#4B6278' }}>{clsLabel}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 700,
                              background: otpVerified ? '#D1FAE5' : '#FEF3C7',
                              color: otpVerified ? '#047857' : '#B45309',
                            }}
                          >
                            {otpVerified ? 'OTP Verified' : 'Pending OTP'}
                          </span>
                        </td>
                        {isAdmin && (
                          <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                            <button
                              onClick={() => handleRemoveStudent(st.id, st.name)}
                              title={`Remove ${st.name}`}
                              style={{
                                border: '1px solid #FECACA',
                                background: '#FEF2F2',
                                color: '#DC2626',
                                borderRadius: 8,
                                padding: '5px 8px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              <Trash2 size={13} />
                              <span>Remove</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-section-head">
            <h3 className="admin-section-title">
              <Zap size={18} color="#17528C" />
              <span>Quick Actions</span>
            </h3>
          </div>
          <div className="admin-qa-grid">
            {isAdmin && (
              <button className="admin-qa-tile" onClick={() => openAddModal('student')}>
                <div className="admin-qa-circle">
                  <UserPlus size={20} />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>Add Student</span>
              </button>
            )}

            {isAdmin && (
              <button className="admin-qa-tile" onClick={() => { setRemoveSearch(''); setShowRemoveModal(true); }}>
                <div className="admin-qa-circle" style={{ background: '#B91C1C' }}>
                  <UserMinus size={20} />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>Remove Student</span>
              </button>
            )}

            {isAdmin && (
              <button className="admin-qa-tile" onClick={() => openAddModal('teacher')}>
                <div className="admin-qa-circle">
                  <ShieldPlus size={20} />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>Add Staff / Admin</span>
              </button>
            )}

            <button className="admin-qa-tile" onClick={() => onOpenModule('fees')}>
              <div className="admin-qa-circle">
                <span style={{ fontSize: 19, fontWeight: 800 }}>₹</span>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>Record Fee</span>
            </button>

            <button className="admin-qa-tile" onClick={() => onOpenModule('student-attendance')}>
              <div className="admin-qa-circle">
                <Calendar size={19} />
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>Mark Attendance</span>
            </button>

            {isAdmin && (
              <button className="admin-qa-tile" onClick={() => onOpenModule('otp-settings')}>
                <div className="admin-qa-circle">
                  <Link2 size={19} />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>OTP SMS Setup</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Add Student / Teacher / Coordinator / Supervisor / Admin Modal */}
      {addModalRole && (
        <div className="admin-modal-backdrop" onClick={() => setAddModalRole(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                Add {form.role.charAt(0).toUpperCase() + form.role.slice(1)}
              </h3>
              <button onClick={() => setAddModalRole(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} style={{ display: 'grid', gap: 12 }}>
              <select
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="admin-input"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="admin-input"
              />
              <input
                required
                placeholder="10-digit Mobile Number (for OTP)"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                className="admin-input"
              />
              {['student', 'teacher', 'coordinator', 'supervisor'].includes(form.role) && (
                <select
                  required
                  value={form.class_id}
                  onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                  className="admin-input"
                >
                  <option value="">Select Class (1st to 12th)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.section || ''}
                    </option>
                  ))}
                </select>
              )}
              {['teacher', 'coordinator', 'supervisor'].includes(form.role) && (
                <input
                  required
                  placeholder="Subject (e.g. Mathematics)"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="admin-input"
                />
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setAddModalRole(null)} className="admin-btn-outline" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="admin-btn-navy" style={{ flex: 1 }}>
                  {saving ? 'Adding...' : `Add ${form.role.charAt(0).toUpperCase() + form.role.slice(1)}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Any Student Modal */}
      {showRemoveModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowRemoveModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Remove Student</h3>
              <button onClick={() => setShowRemoveModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={15} color="#64748B" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search student by name or phone..."
                value={removeSearch}
                onChange={(e) => setRemoveSearch(e.target.value)}
                className="admin-input"
                style={{ paddingLeft: 34 }}
              />
            </div>
            <div style={{ maxHeight: 300, overflowY: 'auto', display: 'grid', gap: 8 }}>
              {filteredStudentsForRemove.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#64748B', fontSize: 13.5, padding: '20px 0' }}>
                  No matching students found.
                </p>
              ) : (
                filteredStudentsForRemove.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>
                        {s.class_name ? `${s.class_name} ${s.section || ''}` : 'Unassigned'} • {s.phone}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveStudent(s.id, s.name)}
                      style={{
                        border: '1px solid #FECACA',
                        background: '#FEF2F2',
                        color: '#DC2626',
                        borderRadius: 8,
                        padding: '6px 10px',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
