import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Globe,
  Link2,
  Search,
  ChevronDown,
  Shield,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/studentPortal.css';
import { SCHOOL_INFO } from '../data/studentPortalDefaults';
import { Footer } from './studentPortal/Footer';

const ADMIN_NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', category: 'Overview' },
  { to: '/admin/users', icon: Users, label: 'Manage Users', category: 'People' },
  { to: '/admin/classes', icon: GraduationCap, label: 'Manage Classes', category: 'Academics' },
  { to: '/admin/websites', icon: Globe, label: 'School Websites', category: 'Resources' },
  { to: '/admin/social', icon: Link2, label: 'Social Media', category: 'Online' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [socialLinks, setSocialLinks] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const headerRef = useRef(null);

  const loadSocialLinks = () => {
    api.get('/social-links')
      .then((res) => setSocialLinks(res.data.social_links || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadSocialLinks();
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = query.trim()
    ? ADMIN_NAV.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const goTo = (to) => {
    navigate(to);
    setSidebarOpen(false);
  };

  return (
    <div className="student-portal">
      {/* Crimson Header */}
      <header className="top-header" ref={headerRef}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="mobile-menu-toggle" onClick={() => setSidebarOpen((o) => !o)} aria-label="Toggle Menu">
            <Menu size={22} />
          </button>

          <div className="header-brand" onClick={() => goTo('/admin')}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.18)',
                border: '2px solid rgba(255,255,255,0.75)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Shield size={21} color="#FFFFFF" />
            </div>
            <div className="header-brand-text">
              <h1>{SCHOOL_INFO.name}</h1>
              <p>Admin Control Panel</p>
            </div>
          </div>
        </div>

        <div className="header-search-wrap">
          <div className="header-search-box">
            <Search size={18} color="#7B8494" />
            <input
              type="text"
              placeholder="Search Admin Menu..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#8B93A1' }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {query.trim() !== '' && (
            <div className="search-dropdown">
              {searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <button
                    key={item.to}
                    className="search-result-item"
                    onClick={() => {
                      goTo(item.to);
                      setQuery('');
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 11.5, color: '#7B8494' }}>{item.category}</span>
                  </button>
                ))
              ) : (
                <div style={{ padding: '12px', fontSize: 13, color: '#7B8494', textAlign: 'center' }}>
                  No menu item matching "{query}"
                </div>
              )}
            </div>
          )}
        </div>

        <div className="header-actions">
          <div style={{ position: 'relative' }}>
            <button className="profile-trigger" onClick={() => setShowProfile((p) => !p)}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.22)',
                  border: '1.5px solid rgba(255,255,255,0.75)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Shield size={17} color="#FFFFFF" />
              </div>
              <ChevronDown size={16} />
            </button>

            {showProfile && (
              <div className="popover-menu" style={{ width: 240 }}>
                <div style={{ paddingBottom: 10, borderBottom: '1px solid #ECEEF2' }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{user?.name}</div>
                  <div style={{ fontSize: 12, color: '#646D7C', marginTop: 2 }}>
                    Administrator • {user?.phone}
                  </div>
                </div>
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <button className="search-result-item" onClick={() => { setShowProfile(false); goTo('/admin/users'); }}>
                    <span>Manage Users</span>
                  </button>
                  <button className="search-result-item" onClick={() => { setShowProfile(false); goTo('/admin/websites'); }}>
                    <span>School Websites</span>
                  </button>
                  <button className="search-result-item" onClick={() => { setShowProfile(false); goTo('/admin/social'); }}>
                    <span>Social Media</span>
                  </button>
                  <button
                    className="search-result-item"
                    style={{ color: '#DC2626', fontWeight: 600 }}
                    onClick={handleLogout}
                  >
                    <span>Logout</span>
                    <LogOut size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="app-body">
        {/* Crimson Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          {ADMIN_NAV.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to;
            return (
              <button
                key={to}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => goTo(to)}
              >
                <Icon size={17} color={isActive ? '#8F101C' : 'rgba(255,255,255,0.92)'} />
                <span>{label}</span>
              </button>
            );
          })}

          {socialLinks.length > 0 && (
            <>
              <p className="sidebar-section-label">School Online</p>
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sidebar-item"
                >
                  <Link2 size={17} color="rgba(255,255,255,0.92)" />
                  <span style={{ flex: 1 }}>{link.platform}</span>
                  <ExternalLink size={13} color="rgba(255,255,255,0.65)" />
                </a>
              ))}
            </>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 12 }}>
            <button className="sidebar-item" onClick={handleLogout} style={{ color: '#FECACA' }}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="main-column">
          <main className="main-content">
            <Outlet context={{ refreshSocialLinks: loadSocialLinks }} />
          </main>
          <Footer schoolInfo={SCHOOL_INFO} />
        </div>
      </div>
    </div>
  );
}
