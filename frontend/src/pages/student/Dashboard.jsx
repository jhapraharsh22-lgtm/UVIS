import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, ClipboardCheck, BarChart3, Globe, Bell } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ pending: 0, present: 0, total_days: 0 });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/student/homework'),
      api.get('/student/attendance'),
      api.get('/student/notifications'),
    ]).then(([hw, att, notif]) => {
      const pending = hw.data.homework.filter(h => h.my_status !== 'done').length;
      const present = att.data.attendance.filter(a => a.status === 'present').length;
      setStats({ pending, present, total_days: att.data.attendance.length });
      setNotifications(notif.data.notifications.slice(0, 5));
    }).catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const attendance_pct = stats.total_days
    ? Math.round((stats.present / stats.total_days) * 100) : 0;

  const cards = [
    { label: 'Pending Homework', value: stats.pending, icon: BookOpen, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Attendance', value: `${attendance_pct}%`, icon: ClipboardCheck, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Good morning, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-gray-500 mt-1">Here's your overview for today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        {cards.map(c => (
          <div key={c.label} className="card flex items-center gap-4">
            <div className={`${c.bg} p-3 rounded-xl`}>
              <c.icon className={`h-6 w-6 ${c.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Recent Notifications</h3>
        </div>
        {notifications.length === 0 ? (
          <p className="text-gray-400 text-sm">No notifications</p>
        ) : (
          <ul className="space-y-3">
            {notifications.map(n => (
              <li key={n.id} className="flex items-start gap-3">
                <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${n.is_read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500">{n.message}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
