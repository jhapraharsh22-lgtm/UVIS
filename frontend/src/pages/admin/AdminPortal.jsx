import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Link2,
  ExternalLink,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/adminPortal.css';
import { AdminModuleIcon } from '../../components/adminPortal/AdminMenuIcons';
import { AdminModuleViews } from '../../components/adminPortal/AdminModuleViews';
import { AdminDashboardHome, SchoolCrestLogo } from '../../components/adminPortal/AdminDashboardHome';

const SIDEBAR_GROUP_1 = [
  { id: 'birthday-calendar', label: 'Birthday Calendar' },
  { id: 'school-calendar', label: 'School Calendar' },
  { id: 'video-gallery', label: 'Video Gallery' },
  { id: 'ptm', label: 'PTM' },
  { id: 'event-gallery', label: 'Event Gallery' },
  { id: 'student-attendance', label: 'Student Attendance' },
  { id: 'school-strength', label: 'School Strength' },
];

const SIDEBAR_GROUP_2 = [
  { id: 'academic', label: 'Academic' },
  { id: 'staff-attendance', label: 'Staff Attendance' },
  { id: 'e-learning-library', label: 'E-Learning Library' },
  { id: 'admission', label: 'Admission' },
  { id: 'fees', label: 'Fees' },
  { id: 'transport', label: 'Transport' },
  { id: 'leave-management', label: 'Leave Management' },
];

const ALL_MODULES = [
  ...SIDEBAR_GROUP_1,
  ...SIDEBAR_GROUP_2,
  { id: 'social-media', label: 'Social Media' },
  { id: 'otp-settings', label: 'OTP SMS Setup' },
];

export default function AdminPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const headerRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const loadData = () => {
    api.get('/social-links')
      .then((res) => setSocialLinks(res.data.social_links || []))
      .catch(() => {});

    if (isAdmin) {
      Promise.all([api.get('/admin/users'), api.get('/admin/classes')])
        .then(([u, c]) => {
          setUsers(u.data.users || []);
          setClasses(c.data.classes || []);
        })
        .catch(() => {});
    } else {
      Promise.all([api.get('/teacher/classes'), api.get('/teacher/teachers')])
        .then(([c, t]) => {
          setClasses(c.data.classes || []);
          setUsers(t.data.teachers || []);
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.role, activeModule]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setShowNotif(false);
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const openModule = (id) => {
    setActiveModule(id);
    setSidebarOpen(false);
    setQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const searchResults = query.trim()
    ? ALL_MODULES.filter((m) => m.label.toLowerCase().includes(query.toLowerCase()))
    : [];

  const initials = (user?.name || 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin-shell">
      {/* Left Navy Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand-box" onClick={() => openModule(null)}>
          <img
            src="/school-logo.jpg"
            alt="United Valley International School Logo"
            style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'contain', background: '#FFFFFF', padding: 4, boxShadow: '0 4px 12px rgba(0,0,0,0.22)' }}
          />
          <div className="admin-brand-title" style={{ textAlign: 'center', fontSize: 13.5, lineHeight: 1.25 }}>
            United Valley International School
          </div>
        </div>

        <nav className="admin-nav-group">
          {SIDEBAR_GROUP_1.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeModule === item.id ? 'active' : ''}`}
              onClick={() => openModule(item.id)}
            >
              <span className="admin-nav-circle">
                <AdminModuleIcon id={item.id} size={18} />
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-nav-divider" />

        <nav className="admin-nav-group">
          {SIDEBAR_GROUP_2.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeModule === item.id ? 'active' : ''}`}
              onClick={() => openModule(item.id)}
            >
              <span className="admin-nav-circle">
                <AdminModuleIcon id={item.id} size={18} />
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-nav-divider" />

        <nav className="admin-nav-group">
          {isAdmin && (
            <button
              className={`admin-nav-item ${activeModule === 'social-media' ? 'active' : ''}`}
              onClick={() => openModule('social-media')}
            >
              <span className="admin-nav-circle">
                <Link2 size={16} color="#355E84" />
              </span>
              <span>Social Media</span>
            </button>
          )}

          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="admin-nav-item"
              style={{ paddingLeft: 14, fontSize: 12.5, opacity: 0.9 }}
            >
              <Link2 size={14} />
              <span style={{ flex: 1 }}>{link.platform}</span>
              <ExternalLink size={12} />
            </a>
          ))}
        </nav>
      </aside>

      {/* Right Main Area */}
      <div className="admin-main-wrap">
        <header className="admin-header" ref={headerRef}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="admin-mobile-menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
            <h1
              className="admin-header-title"
              style={{ cursor: 'pointer' }}
              onClick={() => openModule(null)}
            >
              Admin Dashboard
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="admin-search-wrap">
              <div className="admin-search-box">
                <Search size={16} color="#64748B" />
                <input
                  type="text"
                  placeholder="Search anything..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {query.trim() !== '' && (
                <div className="admin-search-dropdown">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        className="admin-search-item"
                        onClick={() => openModule(item.id)}
                      >
                        <span style={{ fontWeight: 600 }}>{item.label}</span>
                        <span style={{ fontSize: 11, color: '#64748B' }}>Open</span>
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: 10, fontSize: 12.5, color: '#64748B', textAlign: 'center' }}>
                      No module matching "{query}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => {
                  setShowNotif((p) => !p);
                  setShowProfile(false);
                }}
                style={{
                  position: 'relative',
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
                aria-label="Notifications"
              >
                <Bell size={18} color="#0F2942" />
                <span
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -3,
                    width: 17,
                    height: 17,
                    borderRadius: '50%',
                    background: '#DC2626',
                    color: '#FFFFFF',
                    fontSize: 10,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  3
                </span>
              </button>

              {showNotif && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 46,
                    width: 280,
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 14,
                    boxShadow: '0 14px 30px rgba(15, 41, 66, 0.14)',
                    padding: 12,
                    zIndex: 50,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>Admin Notifications</div>
                  <div style={{ display: 'grid', gap: 6, fontSize: 12.5, color: '#475569' }}>
                    <div style={{ padding: 8, borderRadius: 8, background: '#F8FAFC' }}>
                      Review pending leave requests under <strong>Leave Management</strong>.
                    </div>
                    <div style={{ padding: 8, borderRadius: 8, background: '#F8FAFC' }}>
                      Manage school-approved links in <strong>E-Learning Library</strong>.
                    </div>
                    <div style={{ padding: 8, borderRadius: 8, background: '#F8FAFC' }}>
                      Update Instagram &amp; YouTube under <strong>Social Media</strong>.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => {
                  setShowProfile((p) => !p);
                  setShowNotif(false);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '4px 6px',
                  borderRadius: 999,
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#0F4168',
                    color: '#FFFFFF',
                    fontSize: 12.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {initials}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0F2942' }}>
                  {user?.name || 'Admin'}
                </span>
                <ChevronDown size={15} color="#475569" />
              </button>

              {showProfile && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 46,
                    width: 220,
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 14,
                    boxShadow: '0 14px 30px rgba(15, 41, 66, 0.14)',
                    padding: 10,
                    zIndex: 50,
                  }}
                >
                  <div style={{ padding: '6px 8px 10px', borderBottom: '1px solid #F1F5F9' }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{user?.name}</div>
                    <div style={{ fontSize: 11.5, color: '#64748B', textTransform: 'capitalize' }}>
                      {user?.role} • {user?.phone}
                    </div>
                  </div>
                  <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
                    <button className="admin-search-item" onClick={() => { setShowProfile(false); openModule('admission'); }}>
                      <span>Manage Users</span>
                    </button>
                    {isAdmin && (
                      <button className="admin-search-item" onClick={() => { setShowProfile(false); openModule('social-media'); }}>
                        <span>Social Media</span>
                      </button>
                    )}
                    <button
                      className="admin-search-item"
                      style={{ color: '#DC2626', fontWeight: 600 }}
                      onClick={handleLogout}
                    >
                      <span>Logout</span>
                      <LogOut size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="admin-content">
          {!activeModule ? (
            <AdminDashboardHome
              user={user}
              users={users}
              classes={classes}
              isAdmin={isAdmin}
              onOpenModule={openModule}
              onRefreshData={loadData}
            />
          ) : (
            <AdminModuleViews
              moduleId={activeModule}
              users={users}
              classes={classes}
              isAdmin={isAdmin}
              onBack={() => openModule(null)}
              onOpenModule={openModule}
              onRefreshData={loadData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
