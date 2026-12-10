import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Calendar,
  LayoutGrid,
  Users,
  UserPlus,
  GraduationCap,
  Globe,
  Link2,
  ShieldCheck,
  UserCheck,
  Briefcase,
  ArrowRight,
  ExternalLink,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { SCHOOL_INFO } from '../../data/studentPortalDefaults';
import { SchoolBuildingIllustration } from '../../components/studentPortal/SchoolIllustration';

const ROLES = ['student', 'teacher', 'coordinator', 'supervisor'];

const rolePillStyle = {
  student: { bg: '#DCFCE7', color: '#15803D' },
  teacher: { bg: '#DBEAFE', color: '#1D4ED8' },
  coordinator: { bg: '#F3E8FF', color: '#7E22CE' },
  supervisor: { bg: '#FFEDD5', color: '#C2410C' },
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [websites, setWebsites] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'student', class_id: '', subject: '' });

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/users'),
      api.get('/admin/classes'),
      api.get('/admin/websites'),
      api.get('/admin/social-links'),
    ])
      .then(([u, c, w, s]) => {
        setUsers(u.data.users || []);
        setClasses(c.data.classes || []);
        setWebsites(w.data.websites || []);
        setSocialLinks(s.data.social_links || []);
      })
      .catch(() => toast.error('Failed to load admin overview'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/users', form);
      toast.success('User added successfully!');
      setShowAdd(false);
      setForm({ name: '', phone: '', role: 'student', class_id: '', subject: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    } finally {
      setSaving(false);
    }
  };

  const counts = ROLES.reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length;
    return acc;
  }, {});

  const teacherColumnUsers = users.filter((u) =>
    ['teacher', 'coordinator', 'supervisor'].includes(u.role)
  );

  const quickActions = [
    { label: 'All Students', icon: Users, color: '#16A34A', bg: '#DCFCE7', onClick: () => navigate('/admin/users?role=student') },
    { label: 'Teachers', icon: Briefcase, color: '#2563EB', bg: '#DBEAFE', onClick: () => navigate('/admin/users?role=teacher') },
    { label: 'Coordinators', icon: UserCheck, color: '#9333EA', bg: '#F3E8FF', onClick: () => navigate('/admin/users?role=coordinator') },
    { label: 'Supervisors', icon: ShieldCheck, color: '#EA580C', bg: '#FFEDD5', onClick: () => navigate('/admin/users?role=supervisor') },
    { label: 'Manage Classes', icon: GraduationCap, color: '#1D6FE8', bg: '#E6F0FF', onClick: () => navigate('/admin/classes') },
    { label: 'School Websites', icon: Globe, color: '#0891B2', bg: '#CFFAFE', onClick: () => navigate('/admin/websites') },
    { label: 'Social Media', icon: Link2, color: '#E11D48', bg: '#FFE8EE', onClick: () => navigate('/admin/social') },
    { label: 'Add User', icon: UserPlus, color: '#9E111B', bg: '#FDECEF', onClick: () => setShowAdd(true) },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
        <div className="animate-spin h-10 w-10 border-4 border-[#9E111B] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div>
      {/* Top 2-column grid */}
      <div className="dash-top-grid">
        <div className="dash-left-col">
          {/* Welcome Banner */}
          <section className="sp-card welcome-card">
            <div className="welcome-left">
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: '#FDECEF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={30} color="#9E111B" />
              </div>
              <div className="welcome-text">
                <h2>Welcome Back, {user?.name || 'Admin'}!</h2>
                <p>Manage students, teaching staff, classes, websites &amp; social links.</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="date-pill">
                <Calendar size={14} color="#9E111B" />
                <span>{SCHOOL_INFO.currentDateLabel}</span>
              </div>
              <SchoolBuildingIllustration />
            </div>
          </section>

          {/* Quick Access */}
          <section className="sp-card">
            <div className="card-header">
              <h3 className="card-title">
                <LayoutGrid size={18} color="#9E111B" />
                <span>Admin Quick Access</span>
              </h3>
              <button className="link-btn" onClick={() => navigate('/admin/users')}>
                <span>All Users</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="quick-access-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
              {quickActions.map((item) => (
                <button key={item.label} className="qa-item" onClick={item.onClick}>
                  <div className="qa-circle" style={{ backgroundColor: item.bg }}>
                    <item.icon size={23} color={item.color} />
                  </div>
                  <span className="qa-label">{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: School Websites & Social Media */}
        <div className="dash-right-col">
          <section className="sp-card" style={{ paddingBottom: 12 }}>
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h3 className="card-title">
                <Globe size={18} color="#9E111B" />
                <span>School Websites ({websites.length})</span>
              </h3>
              <button className="link-btn" onClick={() => navigate('/admin/websites')}>
                <span>Manage</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {websites.length === 0 ? (
              <p style={{ fontSize: 13, color: '#7B8494', margin: '8px 0' }}>No websites added yet.</p>
            ) : (
              <div>
                {websites.slice(0, 4).map((w) => (
                  <a
                    key={w.id}
                    href={w.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="notice-row"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="notice-left">
                      <span className="notice-dot" />
                      <span className="notice-title" style={{ fontWeight: 600 }}>{w.name}</span>
                    </div>
                    <ExternalLink size={13} color="#7B8494" />
                  </a>
                ))}
              </div>
            )}
          </section>

          <section className="sp-card" style={{ paddingBottom: 12 }}>
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h3 className="card-title">
                <Link2 size={18} color="#1D4ED8" />
                <span>Social Media ({socialLinks.length})</span>
              </h3>
              <button className="link-btn" onClick={() => navigate('/admin/social')}>
                <span>Manage</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {socialLinks.length === 0 ? (
              <p style={{ fontSize: 13, color: '#7B8494', margin: '8px 0' }}>No social links added yet.</p>
            ) : (
              <div>
                {socialLinks.slice(0, 4).map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="download-row"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="notice-left">
                      <span className="pdf-badge" style={{ background: '#FDECEF', color: '#9E111B' }}>
                        <Link2 size={13} />
                      </span>
                      <span className="notice-title" style={{ fontWeight: 600 }}>
                        {s.platform}{s.handle ? ` (@${s.handle.replace(/^@/, '')})` : ''}
                      </span>
                    </div>
                    <ExternalLink size={13} color="#7B8494" />
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Bottom 3-Card Row */}
      <div className="dash-bottom-grid">
        {/* People Summary */}
        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <Users size={18} color="#9E111B" />
              <span>User Directory</span>
            </h3>
            <button className="link-btn" onClick={() => navigate('/admin/users')}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {ROLES.map((role) => (
              <button
                key={role}
                onClick={() => navigate(`/admin/users?role=${role}`)}
                style={{
                  border: '1px solid #ECEEF3',
                  borderRadius: 12,
                  padding: '12px 10px',
                  background: '#FAFBFD',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 800, color: '#19202E' }}>{counts[role] || 0}</div>
                <span
                  className="pill-tag"
                  style={{
                    marginTop: 4,
                    background: rolePillStyle[role].bg,
                    color: rolePillStyle[role].color,
                    textTransform: 'capitalize',
                  }}
                >
                  {role}s
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Teacher Column (Teachers, Coordinators, Supervisors) */}
        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <Briefcase size={18} color="#9E111B" />
              <span>Teacher Column</span>
            </h3>
            <button className="link-btn" onClick={() => navigate('/admin/users?role=teacher')}>
              <span>Manage</span>
              <ArrowRight size={14} />
            </button>
          </div>
          {teacherColumnUsers.length === 0 ? (
            <p style={{ fontSize: 13, color: '#7B8494' }}>No teachers, coordinators, or supervisors yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {teacherColumnUsers.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 11px',
                    borderRadius: 10,
                    background: '#F8F9FB',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{t.name}</div>
                    <div style={{ fontSize: 11.5, color: '#646D7C' }}>
                      {t.subject ? `${t.subject} • ` : ''}{t.phone}
                    </div>
                  </div>
                  <span
                    className="pill-tag"
                    style={{
                      background: rolePillStyle[t.role].bg,
                      color: rolePillStyle[t.role].color,
                      textTransform: 'capitalize',
                    }}
                  >
                    {t.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Classes Overview */}
        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <GraduationCap size={18} color="#9E111B" />
              <span>Classes ({classes.length})</span>
            </h3>
            <button className="link-btn" onClick={() => navigate('/admin/classes')}>
              <span>Manage</span>
              <ArrowRight size={14} />
            </button>
          </div>
          {classes.length === 0 ? (
            <p style={{ fontSize: 13, color: '#7B8494' }}>No classes created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {classes.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 11px',
                    borderRadius: 10,
                    background: '#FDF0F1',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                      {c.name} {c.section || ''}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#646D7C' }}>
                      {c.grade ? `Grade ${c.grade}` : 'Class'}
                    </div>
                  </div>
                  <span className="pill-tag" style={{ background: '#FFFFFF', color: '#9E111B' }}>
                    {c.student_count ?? 0} students
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add User Modal */}
      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Add New User</h3>
              <button onClick={() => setShowAdd(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} style={{ display: 'grid', gap: 12 }}>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="sp-input"
              />
              <input
                required
                placeholder="10-digit Mobile Number"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                className="sp-input"
              />
              <select
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="sp-input"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
              {form.role === 'student' && (
                <select
                  value={form.class_id}
                  onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                  className="sp-input"
                >
                  <option value="">Select Class (optional)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.section || ''}
                    </option>
                  ))}
                </select>
              )}
              {['teacher', 'coordinator', 'supervisor'].includes(form.role) && (
                <input
                  placeholder="Subject (optional)"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="sp-input"
                />
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setShowAdd(false)} className="sp-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="sp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Adding...' : 'Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
