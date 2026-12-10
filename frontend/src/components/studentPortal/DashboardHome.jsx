import React, { useState } from 'react';
import {
  Calendar,
  LayoutGrid,
  Megaphone,
  Download,
  CalendarCheck2,
  CalendarDays,
  Trophy,
  ChevronRight,
  ArrowRight,
  FileText,
  X,
} from 'lucide-react';
import {
  StudentAvatar,
  SchoolBuildingIllustration,
  AchievementMedalGraphic,
} from './SchoolIllustration';
import { ModuleIcon } from './ModuleIcon';
import { AttendanceRing } from './AttendanceRing';

export function DashboardHome({ data, onNavigate, onMarkNoticeRead }) {
  const { schoolInfo, student, quickAccess, notices, downloads, attendance, events, achievements } = data;
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const openNotice = (notice) => {
    setSelectedNotice(notice);
    if (notice.unread) {
      onMarkNoticeRead(notice.id);
    }
  };

  return (
    <div>
      {/* Top 2-column grid */}
      <div className="dash-top-grid">
        <div className="dash-left-col">
          {/* Welcome Banner */}
          <section className="sp-card welcome-card">
            <div className="welcome-left">
              <StudentAvatar size={64} />
              <div className="welcome-text">
                <h2>Welcome Back!</h2>
                <p>{student.greeting}</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="date-pill">
                <Calendar size={14} color="#9E111B" />
                <span>{schoolInfo.currentDateLabel}</span>
              </div>
              <SchoolBuildingIllustration />
            </div>
          </section>

          {/* Quick Access */}
          <section className="sp-card">
            <div className="card-header">
              <h3 className="card-title">
                <LayoutGrid size={18} color="#9E111B" />
                <span>Quick Access</span>
              </h3>
              <button className="link-btn" onClick={() => onNavigate('quick-access-all')}>
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="quick-access-grid">
              {quickAccess.map((item) => (
                <button
                  key={item.id}
                  className="qa-item"
                  onClick={() => onNavigate(item.id)}
                  title={`Open ${item.label}`}
                >
                  <div className="qa-circle" style={{ backgroundColor: item.bg }}>
                    <ModuleIcon id={item.id} color={item.color} size={23} variant="quick" />
                  </div>
                  <span className="qa-label">{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Notices & Downloads */}
        <div className="dash-right-col">
          <section className="sp-card" style={{ paddingBottom: 12 }}>
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h3 className="card-title">
                <Megaphone size={18} color="#9E111B" />
                <span>Notices</span>
              </h3>
              <button className="link-btn" onClick={() => onNavigate('notices')}>
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div>
              {notices.slice(0, 5).map((n) => (
                <button key={n.id} className="notice-row" onClick={() => openNotice(n)}>
                  <div className="notice-left">
                    <span className="notice-dot" />
                    <span className="notice-title" style={{ fontWeight: n.unread ? 700 : 500 }}>
                      {n.title}
                    </span>
                  </div>
                  <span className="notice-date">{n.date}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="sp-card" style={{ paddingBottom: 12 }}>
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h3 className="card-title">
                <Download size={18} color="#1D4ED8" />
                <span>Downloads</span>
              </h3>
              <button className="link-btn" onClick={() => onNavigate('downloads')}>
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div>
              {downloads.slice(0, 4).map((doc) => (
                <button
                  key={doc.id}
                  className="download-row"
                  onClick={() => onNavigate('downloads')}
                >
                  <div className="notice-left">
                    <span className="pdf-badge">
                      <FileText size={14} />
                    </span>
                    <span className="notice-title" style={{ fontWeight: 500 }}>
                      {doc.title}
                    </span>
                  </div>
                  <span className="notice-date">{doc.size}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom 3-Card Row */}
      <div className="dash-bottom-grid">
        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <CalendarCheck2 size={18} color="#9E111B" />
              <span>Attendance Overview</span>
            </h3>
            <button className="link-btn" onClick={() => onNavigate('attendance')}>
              <span>View Details</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 18, paddingTop: 4 }}>
            <AttendanceRing percentage={attendance.percentage} size={86} strokeWidth={9} />
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#19202E' }}>{attendance.status}</div>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#646D7C', lineHeight: 1.45 }}>
                {attendance.summaryText}
              </p>
            </div>
          </div>
        </section>

        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <CalendarDays size={18} color="#9E111B" />
              <span>Upcoming Events</span>
            </h3>
            <button className="link-btn" onClick={() => onNavigate('events')}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {events.map((ev) => (
              <button
                key={ev.id}
                className={`event-row ${ev.highlight ? 'highlight' : 'neutral'}`}
                onClick={() => setSelectedEvent(ev)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    className="event-date-box"
                    style={{ color: ev.highlight ? '#9E111B' : '#374151' }}
                  >
                    <span className="event-date-day">{ev.day}</span>
                    <span className="event-date-month">{ev.month}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1F2937' }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>{ev.time}</div>
                  </div>
                </div>
                <ChevronRight size={16} color="#9E111B" />
              </button>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="card-header">
            <h3 className="card-title">
              <Trophy size={18} color="#D97706" />
              <span>My Achievements</span>
            </h3>
            <button className="link-btn" onClick={() => onNavigate('achievement')}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div
            className="achievement-banner"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigate('achievement')}
          >
            <AchievementMedalGraphic size={58} />
            <div>
              <div style={{ fontSize: 21, fontWeight: 800, color: '#D97706', lineHeight: 1.1 }}>
                {achievements.headline}
              </div>
              <div style={{ fontSize: 13.5, color: '#5C6473', marginTop: 4 }}>
                {achievements.subtitle}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <div className="modal-backdrop" onClick={() => setSelectedNotice(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>
                  {selectedNotice.category} • {selectedNotice.date}
                </span>
                <h3 style={{ margin: '10px 0 6px', fontSize: 18 }}>{selectedNotice.fullTitle}</h3>
              </div>
              <button
                onClick={() => setSelectedNotice(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.6, color: '#4B5563' }}>
              {selectedNotice.body}
            </p>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>
                {selectedEvent.day} {selectedEvent.month}
              </span>
              <button
                onClick={() => setSelectedEvent(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <h3 style={{ margin: '12px 0 4px', fontSize: 19 }}>{selectedEvent.title}</h3>
            <div style={{ fontSize: 13, color: '#646D7C', marginBottom: 12 }}>
              {selectedEvent.time} • {selectedEvent.location}
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#4B5563' }}>
              {selectedEvent.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
