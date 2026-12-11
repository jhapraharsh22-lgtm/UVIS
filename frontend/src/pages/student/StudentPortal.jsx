import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/studentPortal.css';
import {
  SCHOOL_INFO,
  QUICK_ACCESS_ITEMS,
  SIDEBAR_ITEMS,
  DEFAULT_STUDENT_EXTRAS,
} from '../../data/studentPortalDefaults';
import { Header } from '../../components/studentPortal/Header';
import { Sidebar } from '../../components/studentPortal/Sidebar';
import { DashboardHome } from '../../components/studentPortal/DashboardHome';
import { ModuleViews } from '../../components/studentPortal/ModuleViews';
import { Footer } from '../../components/studentPortal/Footer';
import { formatFileSize, getMediaUrl } from '../../utils/media';

export default function StudentPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [socialLinks, setSocialLinks] = useState([]);
  const [data, setData] = useState({
    schoolInfo: SCHOOL_INFO,
    student: {
      name: user?.name || 'Student',
      greeting: `Good Morning, ${user?.name || 'Student'}!`,
      className: user?.class_name
        ? `${user.class_name}${user.section ? ` - ${user.section}` : ''}`
        : 'Student Portal',
      phone: user?.phone || '',
    },
    quickAccess: QUICK_ACCESS_ITEMS,
    homework: [],
    websites: [],
    timetable: [],
    attendance: {
      percentage: 0,
      status: 'No records yet',
      summaryText: 'Attendance records will appear here once marked.',
      presentDays: 0,
      absentDays: 0,
      workingDays: 0,
      monthlyLog: [],
    },
    reportCard: {
      term: `Academic Assessment (${SCHOOL_INFO.academicYear})`,
      percentage: '0%',
      subjects: [],
    },
    notices: DEFAULT_STUDENT_EXTRAS.notices,
    downloads: DEFAULT_STUDENT_EXTRAS.downloads,
    events: DEFAULT_STUDENT_EXTRAS.events,
    leaves: DEFAULT_STUDENT_EXTRAS.leaves,
    remarks: DEFAULT_STUDENT_EXTRAS.remarks,
    mealMenu: DEFAULT_STUDENT_EXTRAS.mealMenu,
    classwork: DEFAULT_STUDENT_EXTRAS.classwork,
    ptm: DEFAULT_STUDENT_EXTRAS.ptm,
    gallery: DEFAULT_STUDENT_EXTRAS.gallery,
    videos: [],
    feedbacks: [],
    exams: DEFAULT_STUDENT_EXTRAS.exams,
    busTracking: DEFAULT_STUDENT_EXTRAS.busTracking,
    fees: DEFAULT_STUDENT_EXTRAS.fees,
    achievements: DEFAULT_STUDENT_EXTRAS.achievements,
  });

  useEffect(() => {
    setData((prev) => ({
      ...prev,
      student: {
        name: user?.name || 'Student',
        greeting: `Good Morning, ${user?.name || 'Student'}!`,
        className: user?.class_name
          ? `${user.class_name}${user.section ? ` - ${user.section}` : ''}`
          : 'Student Portal',
        phone: user?.phone || '',
      },
    }));
  }, [user]);

  useEffect(() => {
    Promise.all([
      api.get('/student/homework'),
      api.get('/student/websites'),
      api.get('/student/attendance'),
      api.get('/student/grades'),
      api.get('/student/timetable'),
      api.get('/student/notifications'),
      api.get('/social-links'),
      api.get('/media?section=gallery').catch(() => ({ data: { media: [] } })),
      api.get('/media?section=downloads').catch(() => ({ data: { media: [] } })),
      api.get('/classwork').catch(() => ({ data: { classwork: [] } })),
      api.get('/videos').catch(() => ({ data: { videos: [] } })),
    ])
      .then(([hwRes, webRes, attRes, grdRes, ttRes, notifRes, socRes, galRes, dlRes, cwRes, vidRes]) => {
        const hwList = (hwRes.data.homework || []).map((h) => ({
          id: h.id,
          subject: h.subject,
          title: h.title,
          description: h.description,
          dueDate: new Date(h.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          completed: h.my_status === 'done',
          attachmentId: h.attachment_id,
          attachmentName: h.attachment_name,
          attachmentMime: h.attachment_mime,
          attachmentSize: h.attachment_size,
        }));

        const attRows = attRes.data.attendance || [];
        const present = attRows.filter((a) => a.status === 'present').length;
        const absent = attRows.filter((a) => a.status === 'absent').length;
        const total = attRows.length;
        const pct = total ? Math.round((present / total) * 100) : 0;
        const monthlyLog = attRows.map((a) => {
          const d = new Date(a.date);
          return {
            date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
            status: a.status.charAt(0).toUpperCase() + a.status.slice(1),
          };
        });

        const gradeRows = grdRes.data.grades || [];
        const totalMarksSum = gradeRows.reduce((s, g) => s + Number(g.total_marks || 0), 0);
        const obtainedSum = gradeRows.reduce((s, g) => s + Number(g.marks_obtained || 0), 0);
        const gradePct = totalMarksSum ? `${((obtainedSum / totalMarksSum) * 100).toFixed(1)}%` : '0%';

        const notifRows = notifRes.data.notifications || [];
        const mappedNotices =
          notifRows.length > 0
            ? notifRows.map((n) => ({
                id: n.id,
                title: n.title,
                fullTitle: n.title,
                date: new Date(n.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                category: n.type || 'Notice',
                unread: !n.is_read,
                body: n.message,
              }))
            : DEFAULT_STUDENT_EXTRAS.notices;

        const galleryRows = galRes.data.media || [];
        const mappedGallery =
          galleryRows.length > 0
            ? galleryRows.map((g) => ({
                id: g.id,
                title: g.title,
                date: g.event_date || new Date(g.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
                description: g.description,
                fileName: g.file_name,
                size: formatFileSize(g.file_size),
                url: getMediaUrl(g.id),
                downloadUrl: getMediaUrl(g.id, { download: true }),
                isReal: true,
              }))
            : DEFAULT_STUDENT_EXTRAS.gallery;

        const downloadRows = dlRes.data.media || [];
        const mappedDownloads =
          downloadRows.length > 0
            ? downloadRows.map((d) => ({
                id: d.id,
                title: d.title,
                description: d.description,
                fileName: d.file_name,
                size: formatFileSize(d.file_size),
                type: d.mime_type === 'application/pdf' ? 'PDF' : 'PHOTO',
                mimeType: d.mime_type,
                updated: new Date(d.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                category: d.category || 'Circular',
                url: getMediaUrl(d.id),
                downloadUrl: getMediaUrl(d.id, { download: true }),
                isReal: true,
              }))
            : DEFAULT_STUDENT_EXTRAS.downloads;

        const cwRows = cwRes.data.classwork || [];
        const mappedClasswork =
          cwRows.length > 0
            ? cwRows.map((cw) => ({
                id: cw.id,
                subject: cw.subject,
                topic: cw.topic,
                summary: cw.summary,
                teacherName: cw.teacher_name,
                date: new Date(cw.work_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                attachmentId: cw.attachment_id,
                attachmentName: cw.attachment_name,
                attachmentMime: cw.attachment_mime,
                attachmentSize: cw.attachment_size,
              }))
            : DEFAULT_STUDENT_EXTRAS.classwork;

        const mappedVideos = (vidRes.data.videos || []).map((v) => ({
          id: v.id,
          title: v.title,
          url: v.url || '',
          mediaId: v.media_id || null,
          mediaName: v.media_name || '',
          mediaMime: v.media_mime || '',
          mediaSize: v.media_size || 0,
          date: v.video_date || new Date(v.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
          description: v.description,
          className: v.class_name ? `${v.class_name} ${v.class_section || ''}`.trim() : 'All Classes',
        }));

        setSocialLinks(socRes.data.social_links || []);

        setData((prev) => ({
          ...prev,
          homework: hwList,
          websites: webRes.data.websites || [],
          timetable: ttRes.data.timetable || [],
          notices: mappedNotices,
          gallery: mappedGallery,
          downloads: mappedDownloads,
          classwork: mappedClasswork,
          videos: mappedVideos,
          attendance: {
            percentage: pct,
            status: total === 0 ? 'No records yet' : pct >= 75 ? 'Good Standing' : 'Needs Attention',
            summaryText:
              total === 0
                ? 'Attendance records will appear here once marked by your teacher.'
                : `You have been present for ${pct}% of ${total} recorded school days.`,
            presentDays: present,
            absentDays: absent,
            workingDays: total,
            monthlyLog,
          },
          reportCard: {
            ...prev.reportCard,
            percentage: gradePct,
            subjects: gradeRows,
          },
        }));
      })
      .catch(() => {
        toast.error('Some student data failed to load');
      });
  }, []);

  const navigateView = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkHomeworkDone = async (homeworkId) => {
    try {
      await api.patch(`/student/homework/${homeworkId}/done`);
      setData((prev) => ({
        ...prev,
        homework: prev.homework.map((h) => (h.id === homeworkId ? { ...h, completed: true } : h)),
      }));
    } catch {
      toast.error('Failed to update homework');
    }
  };

  const handleApplyLeave = (form) => {
    const item = {
      id: `lv-${Date.now()}`,
      ...form,
      days: Number(form.days) || 1,
      status: 'Pending',
    };
    setData((prev) => ({ ...prev, leaves: [item, ...prev.leaves] }));
  };

  const handleSubmitFeedback = (form) => {
    const item = {
      id: `fb-${Date.now()}`,
      ...form,
      date: 'Today',
      status: 'Submitted',
    };
    setData((prev) => ({ ...prev, feedbacks: [item, ...prev.feedbacks] }));
  };

  const handlePayFee = (feeId) => {
    setData((prev) => {
      const items = prev.fees.items.map((f) =>
        f.id === feeId
          ? { ...f, status: 'Paid', paidOn: 'Today', receiptNo: `RCP-${Math.floor(1000 + Math.random() * 9000)}` }
          : f
      );
      const totalDue = items.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
      return { ...prev, fees: { ...prev.fees, items, totalDue } };
    });
  };

  const handleMarkNoticeRead = (id) => {
    setData((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="student-portal">
      <Header
        schoolInfo={data.schoolInfo}
        student={data.student}
        quickAccess={data.quickAccess}
        notices={data.notices}
        onNavigate={navigateView}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onMarkNoticeRead={handleMarkNoticeRead}
        onLogout={handleLogout}
      />

      <div className="app-body">
        <Sidebar
          items={SIDEBAR_ITEMS}
          activeId={activeView}
          isOpen={sidebarOpen}
          onSelect={navigateView}
          socialLinks={socialLinks}
          onLogout={handleLogout}
        />

        <div className="main-column">
          <main className="main-content">
            {activeView === 'home' ? (
              <DashboardHome
                data={data}
                onNavigate={navigateView}
                onMarkNoticeRead={handleMarkNoticeRead}
              />
            ) : (
              <ModuleViews
                viewId={activeView}
                data={data}
                onBack={() => navigateView('home')}
                onNavigate={navigateView}
                onMarkHomeworkDone={handleMarkHomeworkDone}
                onApplyLeave={handleApplyLeave}
                onSubmitFeedback={handleSubmitFeedback}
                onPayFee={handlePayFee}
                onMarkNoticeRead={handleMarkNoticeRead}
              />
            )}
          </main>

          <Footer schoolInfo={data.schoolInfo} />
        </div>
      </div>
    </div>
  );
}
