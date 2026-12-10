import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';
import {
  LayoutDashboard, BookOpen, ClipboardCheck, BarChart3,
  Clock, Globe, Bell, Users, Settings, LogOut,
  GraduationCap, Link2, ChevronRight
} from 'lucide-react';

const studentLinks = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/homework', icon: BookOpen, label: 'Homework' },
  { to: '/student/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/student/grades', icon: BarChart3, label: 'Grades' },
  { to: '/student/timetable', icon: Clock, label: 'Timetable' },
  { to: '/student/websites', icon: Globe, label: 'School Websites' },
];

const teacherLinks = [
  { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teacher/homework', icon: BookOpen, label: 'Homework' },
  { to: '/teacher/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/teacher/grades', icon: BarChart3, label: 'Grades' },
  { to: '/teacher/timetable', icon: Clock, label: 'Timetable' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Manage Users' },
  { to: '/admin/classes', icon: GraduationCap, label: 'Manage Classes' },
  { to: '/admin/websites', icon: Globe, label: 'School Websites' },
  { to: '/admin/social', icon: Link2, label: 'Social Media' },
];

const roleLinksMap = {
  student: studentLinks,
  teacher: teacherLinks,
  coordinator: teacherLinks,
  supervisor: teacherLinks,
  admin: adminLinks,
};

const roleBadgeColor = {
  student:    'bg-green-100 text-green-700',
  teacher:    'bg-blue-100 text-blue-700',
  coordinator:'bg-purple-100 text-purple-700',
  supervisor: 'bg-orange-100 text-orange-700',
  admin:      'bg-red-100 text-red-700',
};

export default function Sidebar({ socialLinks = [] }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const links = roleLinksMap[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col sticky top-0">
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-sm">School App</h1>
            <span className={clsx('badge text-xs', roleBadgeColor[user?.role])}>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
        </div>
        <div className="mt-3 pl-1">
          <p className="font-semibold text-gray-800 text-sm">{user?.name}</p>
          <p className="text-gray-400 text-xs">{user?.phone}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              location.pathname === to
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </Link>
        ))}

        {/* Social Media Section */}
        {socialLinks.length > 0 && (
          <div className="pt-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
              School Online
            </p>
            {socialLinks.map(link => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors group"
              >
                <Link2 className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1">{link.platform}</span>
                <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
