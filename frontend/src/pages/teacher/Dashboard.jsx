import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Users, BookOpen, ClipboardCheck, BarChart3, Clock, ShieldCheck } from 'lucide-react';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const isOversight = user?.role === 'coordinator' || user?.role === 'supervisor';

  useEffect(() => {
    const requests = [api.get('/teacher/classes')];
    if (isOversight) requests.push(api.get('/teacher/teachers'));

    Promise.all(requests)
      .then(([clsRes, staffRes]) => {
        setClasses(clsRes.data.classes || []);
        if (staffRes) setStaff(staffRes.data.teachers || []);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [isOversight]);

  const roleBadge = {
    teacher: 'bg-blue-100 text-blue-700',
    coordinator: 'bg-purple-100 text-purple-700',
    supervisor: 'bg-orange-100 text-orange-700',
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]}!</h2>
          <span className={`badge ${roleBadge[user?.role]}`}>{user?.role}</span>
        </div>
        <p className="text-gray-500 mt-1">
          {isOversight ? 'Oversee classes, teachers, and academic progress.' : 'Manage your classes and students.'}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Assign Homework', icon: BookOpen, link: '/teacher/homework', color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Mark Attendance', icon: ClipboardCheck, link: '/teacher/attendance', color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Enter Grades', icon: BarChart3, link: '/teacher/grades', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Timetable', icon: Clock, link: '/teacher/timetable', color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(item => (
          <Link key={item.label} to={item.link} className="card hover:shadow-md transition-shadow flex items-center gap-3 cursor-pointer">
            <div className={`${item.bg} p-3 rounded-xl`}>
              <item.icon className={`h-6 w-6 ${item.color}`} />
            </div>
            <span className="font-semibold text-gray-900">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Classes */}
      <div className="mb-8">
        <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" /> {isOversight ? 'All School Classes' : 'Classes'} ({classes.length})
        </h3>
        {classes.length === 0 ? (
          <div className="card text-center py-10 text-gray-400">No classes found yet. Ask admin to add classes.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map(c => (
              <div key={c.id} className="card hover:shadow-md transition-shadow">
                <h4 className="font-bold text-gray-900">{c.name} {c.section || ''}</h4>
                <p className="text-sm text-gray-500">
                  {c.grade ? `Grade ${c.grade}` : 'Class'} · {c.student_count ?? 0} students
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Staff Oversight for Coordinators & Supervisors */}
      {isOversight && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" /> Teaching Staff ({staff.length})
          </h3>
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Name', 'Role', 'Subject', 'Phone'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {staff.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${roleBadge[s.role]}`}>{s.role}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{s.subject || '-'}</td>
                    <td className="px-4 py-3 text-gray-500">{s.phone}</td>
                  </tr>
                ))}
                {staff.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">No teaching staff found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
