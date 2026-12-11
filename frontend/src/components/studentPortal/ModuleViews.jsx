import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Download,
  Phone,
  MapPin,
  Clock,
  CreditCard,
  Send,
  Plus,
  Globe,
  ExternalLink,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Film,
} from 'lucide-react';
import { formatFileSize, getMediaUrl, getYoutubeEmbedUrl } from '../../utils/media';
import { AttendanceRing } from './AttendanceRing';
import { ModuleIcon } from './ModuleIcon';
import { AchievementMedalGraphic, StudentAvatar } from './SchoolIllustration';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function ModuleViews({
  viewId,
  data,
  onBack,
  onNavigate,
  onMarkHomeworkDone,
  onApplyLeave,
  onSubmitFeedback,
  onPayFee,
  onMarkNoticeRead,
}) {
  const [hwFilter, setHwFilter] = useState('all');
  const [leaveForm, setLeaveForm] = useState({ from: '', to: '', days: '1', reason: '' });
  const [feedbackForm, setFeedbackForm] = useState({ category: 'Academics', subject: '', message: '' });
  const [statusBanner, setStatusBanner] = useState('');
  const [selectedGallery, setSelectedGallery] = useState(null);

  const notify = (msg) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 3200);
  };

  const titleMap = {
    homework: 'Homework Assignments',
    websites: 'School Websites',
    attendance: 'Attendance Details',
    leaves: 'My Leaves',
    remarks: 'Teacher Remarks',
    'meal-menu': 'Weekly Meal Menu',
    classwork: 'Daily Classwork',
    ptm: 'Parent-Teacher Meeting (PTM)',
    gallery: 'School Photo Gallery',
    videos: 'School Video Gallery',
    feedback: 'Feedback & Suggestions',
    timetable: 'Class Time Table',
    exams: 'Examination Schedule',
    downloads: 'Downloads & Circulars',
    'bus-tracking': 'Live Bus Tracking',
    fees: 'School Fees & Receipts',
    achievement: 'My Achievements',
    'report-card': 'Report Card & Grades',
    notices: 'All School Notices',
    events: 'Upcoming School Events',
    'quick-access-all': 'All Quick Access Modules',
    profile: 'Student Profile',
  };

  const groupedWebsites = (data.websites || []).reduce((acc, w) => {
    const cat = w.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(w);
    return acc;
  }, {});

  const groupedTimetable = DAYS.reduce((acc, day) => {
    acc[day] = (data.timetable || []).filter((t) => t.day_of_week === day);
    return acc;
  }, {});

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="sp-btn-outline" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </button>
          <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>{titleMap[viewId] || 'Module'}</h2>
        </div>

        {statusBanner && (
          <div className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D', padding: '6px 14px' }}>
            {statusBanner}
          </div>
        )}
      </div>

      {viewId === 'quick-access-all' && (
        <div className="sp-card">
          <div className="quick-access-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 20 }}>
            {data.quickAccess.map((item) => (
              <button key={item.id} className="qa-item" onClick={() => onNavigate(item.id)}>
                <div className="qa-circle" style={{ backgroundColor: item.bg, width: 62, height: 62 }}>
                  <ModuleIcon id={item.id} color={item.color} size={26} variant="quick" />
                </div>
                <span className="qa-label" style={{ fontSize: 13.5 }}>{item.label}</span>
                <span style={{ fontSize: 11, color: '#7B8494' }}>{item.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {viewId === 'homework' && (
        <div className="sp-card">
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {['all', 'pending', 'completed'].map((tab) => (
              <button
                key={tab}
                className={hwFilter === tab ? 'sp-btn-primary' : 'sp-btn-outline'}
                onClick={() => setHwFilter(tab)}
                style={{ textTransform: 'capitalize' }}
              >
                {tab}
              </button>
            ))}
          </div>
          {data.homework.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: '#646D7C' }}>
              No homework assigned for your class yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.homework
                .filter((h) => (hwFilter === 'all' ? true : hwFilter === 'pending' ? !h.completed : h.completed))
                .map((hw) => (
                  <div
                    key={hw.id}
                    onClick={async () => {
                      if (!hw.completed) {
                        await onMarkHomeworkDone(hw.id);
                        notify(`Marked "${hw.subject}" homework as completed!`);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 12,
                      border: '1px solid #ECEEF3',
                      background: hw.completed ? '#F8FAFC' : '#FFFFFF',
                      cursor: hw.completed ? 'default' : 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {hw.completed ? (
                        <CheckCircle2 size={22} color="#16A34A" />
                      ) : (
                        <Circle size={22} color="#9E111B" />
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, textDecoration: hw.completed ? 'line-through' : 'none' }}>
                          {hw.title}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#646D7C', marginTop: 2 }}>
                          {hw.subject}{hw.description ? ` • ${hw.description}` : ''}
                        </div>
                        {hw.attachmentId && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 8 }}
                          >
                            {hw.attachmentMime?.startsWith('image/') && (
                              <a href={getMediaUrl(hw.attachmentId)} target="_blank" rel="noopener noreferrer">
                                <img
                                  src={getMediaUrl(hw.attachmentId)}
                                  alt={hw.attachmentName || 'Homework photo'}
                                  style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid #E2E8F0' }}
                                />
                              </a>
                            )}
                            <a
                              href={getMediaUrl(hw.attachmentId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sp-btn-outline"
                              style={{ padding: '4px 10px', fontSize: 12, textDecoration: 'none' }}
                            >
                              <Paperclip size={13} />
                              <span>{hw.attachmentMime === 'application/pdf' ? 'View PDF' : 'View Photo'}</span>
                              <ExternalLink size={12} />
                            </a>
                            <a
                              href={getMediaUrl(hw.attachmentId, { download: true })}
                              download={hw.attachmentName || 'homework'}
                              className="sp-btn-primary"
                              style={{ padding: '4px 10px', fontSize: 12, textDecoration: 'none' }}
                            >
                              <Download size={13} />
                              <span>
                                Download{hw.attachmentSize ? ` (${formatFileSize(hw.attachmentSize)})` : ''}
                              </span>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className="pill-tag"
                      style={{
                        background: hw.completed ? '#DCFCE7' : '#FEF3C7',
                        color: hw.completed ? '#15803D' : '#B45309',
                      }}
                    >
                      {hw.completed ? 'Completed' : `Due: ${hw.dueDate}`}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {viewId === 'websites' && (
        <div style={{ display: 'grid', gap: 18 }}>
          {Object.keys(groupedWebsites).length === 0 ? (
            <div className="sp-card" style={{ textAlign: 'center', padding: '40px 16px', color: '#646D7C' }}>
              No school websites added by the admin yet.
            </div>
          ) : (
            Object.entries(groupedWebsites).map(([category, sites]) => (
              <div key={category} className="sp-card">
                <div className="card-header">
                  <span className="pill-tag" style={{ background: '#E0F2FE', color: '#0369A1' }}>
                    {category}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 14 }}>
                  {sites.map((site) => (
                    <a
                      key={site.id}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid #ECEEF3',
                        textDecoration: 'none',
                        color: 'inherit',
                        background: '#FAFBFD',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: '#E6F0FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Globe size={20} color="#1D6FE8" />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14.5 }}>
                          <span>{site.name}</span>
                          <ExternalLink size={13} color="#646D7C" />
                        </div>
                        {site.description && (
                          <div style={{ fontSize: 12.5, color: '#646D7C', marginTop: 3 }}>
                            {site.description}
                          </div>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {viewId === 'attendance' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 18 }}>
          <div className="sp-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <AttendanceRing percentage={data.attendance.percentage} size={120} strokeWidth={11} />
            <h3 style={{ margin: '14px 0 4px' }}>Overall Attendance</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: '#646D7C' }}>{data.attendance.summaryText}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, width: '100%', marginTop: 18 }}>
              <div style={{ background: '#F0FDF4', padding: 10, borderRadius: 10 }}>
                <strong style={{ color: '#15803D', fontSize: 18 }}>{data.attendance.presentDays}</strong>
                <div style={{ fontSize: 11, color: '#646D7C' }}>Present</div>
              </div>
              <div style={{ background: '#FEF2F2', padding: 10, borderRadius: 10 }}>
                <strong style={{ color: '#DC2626', fontSize: 18 }}>{data.attendance.absentDays}</strong>
                <div style={{ fontSize: 11, color: '#646D7C' }}>Absent</div>
              </div>
              <div style={{ background: '#EFF6FF', padding: 10, borderRadius: 10 }}>
                <strong style={{ color: '#1D4ED8', fontSize: 18 }}>{data.attendance.workingDays}</strong>
                <div style={{ fontSize: 11, color: '#646D7C' }}>Total</div>
              </div>
            </div>
          </div>

          <div className="sp-card">
            <h3 style={{ marginTop: 0 }}>Recent Attendance Log</h3>
            {data.attendance.monthlyLog.length === 0 ? (
              <p style={{ color: '#646D7C', fontSize: 13.5 }}>No attendance marked yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5E7EB', color: '#646D7C' }}>
                    <th style={{ padding: '10px 8px' }}>Date</th>
                    <th style={{ padding: '10px 8px' }}>Day</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.attendance.monthlyLog.map((row) => (
                    <tr key={row.date} style={{ borderBottom: '1px solid #F3F4F6' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 600 }}>{row.date}</td>
                      <td style={{ padding: '10px 8px' }}>{row.day}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          className="pill-tag"
                          style={{
                            background: row.status === 'Present' ? '#DCFCE7' : row.status === 'Late' ? '#FEF3C7' : '#FEE2E2',
                            color: row.status === 'Present' ? '#15803D' : row.status === 'Late' ? '#B45309' : '#DC2626',
                          }}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {viewId === 'timetable' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {DAYS.map((day) => (
            <div key={day} className="sp-card">
              <h3 style={{ margin: '0 0 12px', fontSize: 16, color: '#9E111B' }}>{day}</h3>
              {groupedTimetable[day].length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: '#7B8494' }}>No classes scheduled</p>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {groupedTimetable[day].map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: '#F8FAFC',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{p.subject}</div>
                        <div style={{ fontSize: 12, color: '#646D7C' }}>{p.teacher_name || 'TBA'}</div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#4B5563' }}>
                        {p.start_time?.slice(0, 5)} – {p.end_time?.slice(0, 5)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {viewId === 'report-card' && (
        <div className="sp-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0 }}>{data.reportCard.term}</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#646D7C' }}>
                {data.student.name} ({data.student.className})
              </p>
            </div>
            {data.reportCard.subjects.length > 0 && (
              <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D', fontSize: 14, padding: '6px 14px' }}>
                Overall: {data.reportCard.percentage}
              </span>
            )}
          </div>

          {data.reportCard.subjects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#646D7C' }}>
              No grades recorded yet.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid #F1F5F9', color: '#646D7C' }}>
                  <th style={{ padding: 12 }}>Subject</th>
                  <th style={{ padding: 12 }}>Exam</th>
                  <th style={{ padding: 12 }}>Marks</th>
                  <th style={{ padding: 12 }}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {data.reportCard.subjects.map((sub, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: 12, fontWeight: 600 }}>{sub.subject}</td>
                    <td style={{ padding: 12, color: '#646D7C' }}>{sub.exam_type}</td>
                    <td style={{ padding: 12 }}>{sub.marks_obtained} / {sub.total_marks}</td>
                    <td style={{ padding: 12 }}>
                      <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D' }}>{sub.grade_letter}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {viewId === 'leaves' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 18 }}>
          <form
            className="sp-card"
            onSubmit={(e) => {
              e.preventDefault();
              if (!leaveForm.from || !leaveForm.to || !leaveForm.reason) return;
              onApplyLeave(leaveForm);
              setLeaveForm({ from: '', to: '', days: '1', reason: '' });
              notify('Leave application submitted!');
            }}
          >
            <h3 style={{ marginTop: 0 }}>Apply for Leave</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                From Date
                <input type="date" required value={leaveForm.from} onChange={(e) => setLeaveForm({ ...leaveForm, from: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                To Date
                <input type="date" required value={leaveForm.to} onChange={(e) => setLeaveForm({ ...leaveForm, to: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                Number of Days
                <input type="number" min="1" max="30" value={leaveForm.days} onChange={(e) => setLeaveForm({ ...leaveForm, days: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                Reason
                <textarea rows={3} required placeholder="Enter reason..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} style={inputStyle} />
              </label>
              <button type="submit" className="sp-btn-primary">
                <Plus size={16} />
                <span>Submit Leave Request</span>
              </button>
            </div>
          </form>

          <div className="sp-card">
            <h3 style={{ marginTop: 0 }}>Leave History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.leaves.map((lv) => (
                <div key={lv.id} style={{ padding: 14, borderRadius: 12, border: '1px solid #ECEEF3' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{lv.from} → {lv.to} ({lv.days} day{lv.days > 1 ? 's' : ''})</strong>
                    <span className="pill-tag" style={{ background: lv.status === 'Approved' ? '#DCFCE7' : '#FEF3C7', color: lv.status === 'Approved' ? '#15803D' : '#B45309' }}>
                      {lv.status}
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 13.5, color: '#646D7C' }}>{lv.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewId === 'remarks' && (
        <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
          {data.remarks.map((r) => (
            <div key={r.id} style={{ padding: 16, borderRadius: 12, border: '1px solid #ECEEF3' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{r.teacher} • {r.subject}</strong>
                <span className="pill-tag" style={{ background: '#E0F2FE', color: '#0369A1' }}>{r.type} • {r.date}</span>
              </div>
              <p style={{ margin: '8px 0 0', color: '#4B5563', fontSize: 14 }}>{r.note}</p>
            </div>
          ))}
        </div>
      )}

      {viewId === 'meal-menu' && (
        <div className="sp-card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid #F1F5F9', color: '#646D7C' }}>
                <th style={{ padding: 12 }}>Day</th>
                <th style={{ padding: 12 }}>Breakfast</th>
                <th style={{ padding: 12 }}>Lunch</th>
                <th style={{ padding: 12 }}>Evening Snack</th>
              </tr>
            </thead>
            <tbody>
              {data.mealMenu.map((m) => (
                <tr key={m.day} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: 12, fontWeight: 700, color: '#9E111B' }}>{m.day}</td>
                  <td style={{ padding: 12 }}>{m.breakfast}</td>
                  <td style={{ padding: 12 }}>{m.lunch}</td>
                  <td style={{ padding: 12 }}>{m.snack}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewId === 'classwork' && (
        <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
          {data.classwork.map((cw) => (
            <div key={cw.id} style={{ padding: 16, borderRadius: 12, border: '1px solid #ECEEF3' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="pill-tag" style={{ background: '#F3E8FF', color: '#7E22CE' }}>{cw.subject}</span>
                <span style={{ fontSize: 12.5, color: '#646D7C' }}>
                  {cw.date}{cw.teacherName ? ` • ${cw.teacherName}` : ''}
                </span>
              </div>
              <h4 style={{ margin: '8px 0 4px', fontSize: 16 }}>{cw.topic}</h4>
              {cw.summary && <p style={{ margin: 0, fontSize: 13.5, color: '#4B5563' }}>{cw.summary}</p>}
              {cw.attachmentId && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 10 }}>
                  {cw.attachmentMime?.startsWith('image/') && (
                    <a href={getMediaUrl(cw.attachmentId)} target="_blank" rel="noopener noreferrer">
                      <img
                        src={getMediaUrl(cw.attachmentId)}
                        alt={cw.attachmentName || 'Classwork photo'}
                        style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid #E2E8F0' }}
                      />
                    </a>
                  )}
                  <a
                    href={getMediaUrl(cw.attachmentId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sp-btn-outline"
                    style={{ padding: '5px 10px', fontSize: 12.5, textDecoration: 'none' }}
                  >
                    <Paperclip size={13} />
                    <span>{cw.attachmentMime === 'application/pdf' ? 'View PDF' : 'View Photo'}</span>
                    <ExternalLink size={12} />
                  </a>
                  <a
                    href={getMediaUrl(cw.attachmentId, { download: true })}
                    download={cw.attachmentName || 'classwork'}
                    className="sp-btn-primary"
                    style={{ padding: '5px 10px', fontSize: 12.5, textDecoration: 'none' }}
                  >
                    <Download size={13} />
                    <span>
                      Download{cw.attachmentSize ? ` (${formatFileSize(cw.attachmentSize)})` : ''}
                    </span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {viewId === 'ptm' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="sp-card" style={{ borderLeft: '4px solid #9E111B' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Upcoming PTM Slot</h3>
              <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D' }}>{data.ptm.upcoming.status}</span>
            </div>
            <p style={{ margin: '8px 0 4px', fontSize: 15, fontWeight: 700 }}>{data.ptm.upcoming.date} • {data.ptm.upcoming.slot}</p>
            <p style={{ margin: 0, color: '#646D7C', fontSize: 13.5 }}>{data.ptm.upcoming.teacher} — {data.ptm.upcoming.venue}</p>
          </div>
          <div className="sp-card">
            <h3 style={{ marginTop: 0 }}>Past PTM Notes</h3>
            {data.ptm.past.map((p) => (
              <div key={p.date} style={{ padding: 12, background: '#F8FAFC', borderRadius: 10 }}>
                <strong>{p.date}</strong> • {p.teacher}
                <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#4B5563' }}>{p.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewId === 'gallery' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="sp-btn-outline" onClick={() => onNavigate('videos')}>
              <Film size={15} />
              <span>Open Video Gallery ({(data.videos || []).length})</span>
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 16 }}>
          {data.gallery.map((album) => (
            <div key={album.id} className="sp-card" style={{ cursor: 'pointer', textAlign: 'center' }} onClick={() => setSelectedGallery(album)}>
              {album.isReal ? (
                <img
                  src={album.url}
                  alt={album.title}
                  style={{ width: '100%', height: 145, objectFit: 'cover', borderRadius: 12, marginBottom: 12, background: '#F1F5F9' }}
                />
              ) : (
                <div style={{ height: 110, borderRadius: 12, background: `${album.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, marginBottom: 12 }}>
                  {album.emoji}
                </div>
              )}
              <div style={{ fontWeight: 700, fontSize: 15 }}>{album.title}</div>
              <div style={{ fontSize: 12.5, color: '#646D7C', marginTop: 4 }}>
                {album.isReal ? `${album.date}${album.size ? ` • ${album.size}` : ''}` : `${album.date} • ${album.photos} Photos`}
              </div>
            </div>
          ))}
          {selectedGallery && (
            <div className="modal-backdrop" onClick={() => setSelectedGallery(null)}>
              <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                {selectedGallery.isReal ? (
                  <>
                    <h3 style={{ marginTop: 0 }}>{selectedGallery.title}</h3>
                    <p style={{ color: '#646D7C', fontSize: 13.5 }}>
                      {selectedGallery.date}{selectedGallery.description ? ` • ${selectedGallery.description}` : ''}
                    </p>
                    <img
                      src={selectedGallery.url}
                      alt={selectedGallery.title}
                      style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', borderRadius: 12, background: '#F8FAFC', marginTop: 8 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                      <a
                        href={selectedGallery.downloadUrl}
                        download={selectedGallery.fileName}
                        className="sp-btn-primary"
                        style={{ textDecoration: 'none' }}
                      >
                        <Download size={15} />
                        <span>Download Photo</span>
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 style={{ marginTop: 0 }}>{selectedGallery.emoji} {selectedGallery.title}</h3>
                    <p style={{ color: '#646D7C', fontSize: 13.5 }}>{selectedGallery.photos} highlights captured in {selectedGallery.date}.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12 }}>
                      {[1, 2, 3, 4, 5, 6].map((idx) => (
                        <div key={idx} style={{ height: 76, borderRadius: 10, background: `${selectedGallery.accent}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                          {selectedGallery.emoji}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          </div>
        </div>
      )}

      {viewId === 'videos' && (
        <div className="sp-card" style={{ display: 'grid', gap: 16 }}>
          {(!data.videos || data.videos.length === 0) ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: '#646D7C' }}>
              No school videos have been posted yet. Videos added by your school admin will appear here.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {data.videos.map((v) => {
                const embedUrl = getYoutubeEmbedUrl(v.url);
                return (
                  <div key={v.id} style={{ borderRadius: 14, border: '1px solid #ECEEF3', overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column' }}>
                    {v.mediaId ? (
                      <video
                        controls
                        preload="metadata"
                        src={getMediaUrl(v.mediaId)}
                        style={{ width: '100%', maxHeight: 230, background: '#0F172A' }}
                      />
                    ) : embedUrl ? (
                      <div style={{ position: 'relative', paddingTop: '56.25%', background: '#0F172A' }}>
                        <iframe
                          src={embedUrl}
                          title={v.title}
                          referrerPolicy="strict-origin-when-cross-origin"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                        />
                      </div>
                    ) : (
                      <div style={{ height: 140, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626' }}>
                        <Film size={44} />
                      </div>
                    )}
                    <div style={{ padding: 14, display: 'grid', gap: 6, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: '#19202E' }}>{v.title}</div>
                      <div style={{ fontSize: 12.5, color: '#646D7C' }}>
                        {v.date} • {v.className}
                        {v.mediaSize ? ` • ${formatFileSize(v.mediaSize)}` : ''}
                      </div>
                      {v.description && (
                        <p style={{ margin: 0, fontSize: 13, color: '#4B5563' }}>{v.description}</p>
                      )}
                      <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 8 }}>
                        {v.mediaId && (
                          <a
                            href={getMediaUrl(v.mediaId, { download: true })}
                            download={v.mediaName || 'video.mp4'}
                            className="sp-btn-primary"
                            style={{ textDecoration: 'none', flex: 1, justifyContent: 'center' }}
                          >
                            <Download size={15} />
                            <span>Download Video</span>
                          </a>
                        )}
                        {v.url && (
                          <a
                            href={v.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="sp-btn-primary"
                            style={{ textDecoration: 'none', flex: 1, justifyContent: 'center' }}
                          >
                            <ExternalLink size={15} />
                            <span>Open Video Link</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {viewId === 'feedback' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <form
            className="sp-card"
            onSubmit={(e) => {
              e.preventDefault();
              if (!feedbackForm.subject || !feedbackForm.message) return;
              onSubmitFeedback(feedbackForm);
              setFeedbackForm({ category: 'Academics', subject: '', message: '' });
              notify('Thank you! Your feedback has been sent.');
            }}
          >
            <h3 style={{ marginTop: 0 }}>Send Feedback</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                Category
                <select value={feedbackForm.category} onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })} style={inputStyle}>
                  <option>Academics</option>
                  <option>Transport</option>
                  <option>Cafeteria</option>
                  <option>Facilities</option>
                </select>
              </label>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                Subject
                <input type="text" required placeholder="Brief topic" value={feedbackForm.subject} onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })} style={inputStyle} />
              </label>
              <label style={{ fontSize: 13, fontWeight: 600 }}>
                Message
                <textarea rows={4} required placeholder="Share your feedback..." value={feedbackForm.message} onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })} style={inputStyle} />
              </label>
              <button type="submit" className="sp-btn-primary">
                <Send size={15} />
                <span>Submit Feedback</span>
              </button>
            </div>
          </form>

          <div className="sp-card">
            <h3 style={{ marginTop: 0 }}>Recent Submissions</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {data.feedbacks.length === 0 ? (
                <p style={{ color: '#646D7C', fontSize: 13.5 }}>No feedback submitted yet.</p>
              ) : (
                data.feedbacks.map((fb) => (
                  <div key={fb.id} style={{ padding: 14, borderRadius: 12, border: '1px solid #ECEEF3' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{fb.subject}</strong>
                      <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D' }}>{fb.status}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#646D7C', marginTop: 2 }}>{fb.category} • {fb.date}</div>
                    <p style={{ margin: '6px 0 0', fontSize: 13.5, color: '#4B5563' }}>{fb.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {viewId === 'exams' && (
        <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
          {data.exams.map((ex) => (
            <div key={ex.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderRadius: 12, border: '1px solid #ECEEF3' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15.5 }}>{ex.subject}</div>
                <div style={{ fontSize: 13, color: '#646D7C', marginTop: 3 }}>Syllabus: {ex.syllabus} • {ex.room}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>{ex.date}</span>
                <div style={{ fontSize: 12, color: '#646D7C', marginTop: 4 }}>{ex.time}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewId === 'downloads' && (
        <div className="sp-card" style={{ display: 'grid', gap: 10 }}>
          {data.downloads.map((doc) => (
            <div key={doc.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, border: '1px solid #ECEEF3' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="pdf-badge" style={doc.type === 'PHOTO' ? { background: '#DBEAFE', color: '#1D4ED8' } : undefined}>
                  {doc.type === 'PHOTO' ? <ImageIcon size={16} /> : <FileText size={16} />}
                </span>
                <div>
                  <div style={{ fontWeight: 700 }}>{doc.title}</div>
                  <div style={{ fontSize: 12.5, color: '#646D7C', marginTop: 2 }}>
                    {doc.category ? `${doc.category} • ` : ''}{doc.type} • {doc.size} • Updated {doc.updated}
                  </div>
                  {doc.description && (
                    <div style={{ fontSize: 12, color: '#4B5563', marginTop: 2 }}>{doc.description}</div>
                  )}
                </div>
              </div>
              {doc.isReal ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sp-btn-outline"
                    style={{ textDecoration: 'none' }}
                  >
                    <ExternalLink size={15} />
                    <span>View</span>
                  </a>
                  <a
                    href={doc.downloadUrl}
                    download={doc.fileName}
                    className="sp-btn-primary"
                    style={{ textDecoration: 'none' }}
                  >
                    <Download size={15} />
                    <span>Download</span>
                  </a>
                </div>
              ) : (
                <button className="sp-btn-primary" onClick={() => notify(`Preparing ${doc.title} (${doc.type})...`)}>
                  <Download size={15} />
                  <span>Download</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {viewId === 'bus-tracking' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 18 }}>
          <div className="sp-card">
            <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D' }}>{data.busTracking.status}</span>
            <h3 style={{ margin: '12px 0 4px' }}>{data.busTracking.busNumber}</h3>
            <p style={{ margin: 0, color: '#646D7C', fontSize: 13.5 }}>Next Stop: <strong>{data.busTracking.nextStop}</strong></p>
            <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: '#FFFBEB', border: '1px solid #FDE68A' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#B45309' }}>
                <Clock size={18} />
                <span>ETA: {data.busTracking.etaMinutes} minutes</span>
              </div>
            </div>
            <div style={{ marginTop: 16, fontSize: 13.5, display: 'grid', gap: 6 }}>
              <div><strong>Driver:</strong> {data.busTracking.driverName}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={14} color="#9E111B" />
                <span>{data.busTracking.driverPhone}</span>
              </div>
              <div><strong>Attendant:</strong> {data.busTracking.attendant}</div>
            </div>
          </div>

          <div className="sp-card">
            <h3 style={{ marginTop: 0 }}>Route Stops</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              {data.busTracking.stops.map((stop) => (
                <div key={stop.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <MapPin size={18} color={stop.status === 'passed' ? '#16A34A' : stop.status === 'current' ? '#EA580C' : '#9CA3AF'} />
                    <span style={{ fontWeight: stop.status === 'current' ? 700 : 500 }}>{stop.name}</span>
                  </div>
                  <span style={{ fontSize: 12.5, color: '#646D7C' }}>{stop.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewId === 'fees' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="sp-card">
            <div style={{ fontSize: 13, color: '#646D7C' }}>Total Outstanding Balance</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: data.fees.totalDue > 0 ? '#9E111B' : '#15803D' }}>
              ₹{data.fees.totalDue.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12.5, color: '#646D7C' }}>
              {data.fees.totalDue > 0 ? `Due by ${data.fees.dueDate}` : 'All dues cleared!'}
            </div>
          </div>

          <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
            {data.fees.items.map((fee) => (
              <div key={fee.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderRadius: 12, border: '1px solid #ECEEF3' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{fee.title}</div>
                  <div style={{ fontSize: 12.5, color: '#646D7C', marginTop: 2 }}>
                    {fee.status === 'Paid' ? `Paid on ${fee.paidOn} • Receipt ${fee.receiptNo}` : `Due: ${fee.dueDate}`}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <strong>₹{fee.amount.toLocaleString('en-IN')}</strong>
                  {fee.status === 'Paid' ? (
                    <span className="pill-tag" style={{ background: '#DCFCE7', color: '#15803D' }}>Paid</span>
                  ) : (
                    <button
                      className="sp-btn-primary"
                      onClick={() => {
                        onPayFee(fee.id);
                        notify(`Payment recorded for ${fee.title}`);
                      }}
                    >
                      <CreditCard size={15} />
                      <span>Pay Now</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewId === 'achievement' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="sp-card">
            <div className="achievement-banner">
              <AchievementMedalGraphic size={68} />
              <div>
                <h3 style={{ margin: 0, fontSize: 22, color: '#D97706' }}>{data.achievements.headline}</h3>
                <p style={{ margin: '4px 0 0', color: '#5C6473' }}>{data.achievements.subtitle}</p>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {data.achievements.badges.map((b) => (
              <div key={b.id} className="sp-card">
                <span className="pill-tag" style={{ background: '#FEF3C7', color: '#B45309' }}>{b.category} • {b.date}</span>
                <h4 style={{ margin: '10px 0 6px', fontSize: 16 }}>{b.title}</h4>
                <p style={{ margin: 0, fontSize: 13.5, color: '#4B5563' }}>{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewId === 'notices' && (
        <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
          {data.notices.map((n) => (
            <div
              key={n.id}
              onClick={() => onMarkNoticeRead(n.id)}
              style={{
                padding: 16,
                borderRadius: 12,
                border: '1px solid #ECEEF3',
                background: n.unread ? '#FDF2F3' : '#FFFFFF',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>{n.category} • {n.date}</span>
                {n.unread && <span style={{ fontSize: 11.5, fontWeight: 700, color: '#9E111B' }}>Unread</span>}
              </div>
              <h4 style={{ margin: '8px 0 4px', fontSize: 15.5 }}>{n.fullTitle}</h4>
              <p style={{ margin: 0, fontSize: 13.5, color: '#4B5563', lineHeight: 1.55 }}>{n.body}</p>
            </div>
          ))}
        </div>
      )}

      {viewId === 'events' && (
        <div className="sp-card" style={{ display: 'grid', gap: 12 }}>
          {data.events.map((ev) => (
            <div key={ev.id} style={{ padding: 16, borderRadius: 12, border: '1px solid #ECEEF3' }}>
              <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>{ev.day} {ev.month} • {ev.time}</span>
              <h4 style={{ margin: '8px 0 4px', fontSize: 16 }}>{ev.title}</h4>
              <div style={{ fontSize: 12.5, color: '#646D7C', marginBottom: 6 }}>{ev.location}</div>
              <p style={{ margin: 0, fontSize: 13.5, color: '#4B5563' }}>{ev.description}</p>
            </div>
          ))}
        </div>
      )}

      {viewId === 'profile' && (
        <div className="sp-card" style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 16, borderBottom: '1px solid #ECEEF3' }}>
            <StudentAvatar size={72} />
            <div>
              <h3 style={{ margin: 0, fontSize: 20 }}>{data.student.name}</h3>
              <p style={{ margin: '4px 0 0', color: '#646D7C' }}>{data.student.className} • Student</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16, fontSize: 14 }}>
            <div><strong>Student Name:</strong> {data.student.name}</div>
            <div><strong>Class:</strong> {data.student.className}</div>
            <div><strong>Registered Phone:</strong> {data.student.phone}</div>
            <div><strong>Academic Year:</strong> {data.schoolInfo.academicYear}</div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  marginTop: 6,
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid #D1D5DB',
  fontSize: 13.5,
  outline: 'none',
};
