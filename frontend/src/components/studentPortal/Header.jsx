import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, ChevronDown, User, Menu, X, LogOut } from 'lucide-react';
import { StudentAvatar } from './SchoolIllustration';

export function Header({
  schoolInfo,
  student,
  quickAccess,
  notices,
  onNavigate,
  onToggleSidebar,
  onMarkNoticeRead,
  onLogout,
}) {
  const [query, setQuery] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const wrapRef = useRef(null);

  const unreadCount = notices.filter((n) => n.unread).length;

  const searchResults = query.trim()
    ? quickAccess.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setShowNotif(false);
        setShowProfile(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="top-header" ref={wrapRef}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="mobile-menu-toggle" onClick={onToggleSidebar} aria-label="Toggle Menu">
          <Menu size={22} />
        </button>

        <div className="header-brand" onClick={() => onNavigate('home')}>
          <img
            src="/school-logo.jpg"
            alt="United Valley International School Logo"
            style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'contain', background: '#FFFFFF', padding: 2, flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.16)' }}
          />
          <div className="header-brand-text">
            <h1>{schoolInfo.name}</h1>
            <p>{schoolInfo.tagline}</p>
          </div>
        </div>
      </div>

      <div className="header-search-wrap">
        <div className="header-search-box">
          <Search size={18} color="#7B8494" />
          <input
            type="text"
            placeholder="Search Menu..."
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
                  key={item.id}
                  className="search-result-item"
                  onClick={() => {
                    onNavigate(item.id);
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
          <button
            className="icon-btn"
            onClick={() => {
              setShowNotif((prev) => !prev);
              setShowProfile(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={21} fill="#FFFFFF" color="#FFFFFF" />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>

          {showNotif && (
            <div className="popover-menu">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 14 }}>Notifications</strong>
                <button
                  className="link-btn"
                  onClick={() => {
                    setShowNotif(false);
                    onNavigate('notices');
                  }}
                >
                  View All
                </button>
              </div>
              {notices.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    onMarkNoticeRead(n.id);
                    setShowNotif(false);
                    onNavigate('notices');
                  }}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: n.unread ? '#FDF2F3' : 'transparent',
                    cursor: 'pointer',
                    marginBottom: 4,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: n.unread ? 700 : 500, color: '#1F2937' }}>
                    {n.fullTitle}
                  </div>
                  <div style={{ fontSize: 11, color: '#7B8494', marginTop: 2 }}>{n.date} • {n.category}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            className="profile-trigger"
            onClick={() => {
              setShowProfile((prev) => !prev);
              setShowNotif(false);
            }}
          >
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
              <User size={18} color="#FFFFFF" />
            </div>
            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="popover-menu" style={{ width: 250 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottom: '1px solid #ECEEF2' }}>
                <StudentAvatar size={40} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{student.name}</div>
                  <div style={{ fontSize: 12, color: '#646D7C' }}>{student.className} • {student.phone}</div>
                </div>
              </div>
              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button
                  className="search-result-item"
                  onClick={() => {
                    setShowProfile(false);
                    onNavigate('profile');
                  }}
                >
                  <span>My Profile & ID Card</span>
                </button>
                <button
                  className="search-result-item"
                  onClick={() => {
                    setShowProfile(false);
                    onNavigate('report-card');
                  }}
                >
                  <span>Report Card</span>
                </button>
                <button
                  className="search-result-item"
                  onClick={() => {
                    setShowProfile(false);
                    onNavigate('websites');
                  }}
                >
                  <span>School Websites</span>
                </button>
                <button
                  className="search-result-item"
                  style={{ color: '#DC2626', fontWeight: 600 }}
                  onClick={onLogout}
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
  );
}
