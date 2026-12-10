import React from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  LogOut,
  Cake,
  CalendarClock,
  Film,
  ClipboardList,
  Image,
  BookUser,
  School,
} from 'lucide-react';

const ICON_COLOR = '#355E84';

export function AdminModuleIcon({ id, size = 26 }) {
  if (id === 'fees') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path
          d="M16 4.5l1.9 2.3 2.9-.5.9 2.8 2.8.9-.5 2.9 2.3 1.9-1.5 2.6 1.5 2.6-2.3 1.9.5 2.9-2.8.9-.9 2.8-2.9-.5L16 27.5l-1.9-2.3-2.9.5-.9-2.8-2.8-.9.5-2.9-2.3-1.9 1.5-2.6-1.5-2.6 2.3-1.9-.5-2.9 2.8-.9.9-2.8 2.9.5L16 4.5z"
          stroke={ICON_COLOR}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="6.8" stroke={ICON_COLOR} strokeWidth="1.5" />
        <text x="16" y="19.5" textAnchor="middle" fontSize="10" fontWeight="700" fill={ICON_COLOR}>
          ₹
        </text>
      </svg>
    );
  }

  if (id === 'e-learning-library') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect x="4" y="6" width="24" height="16" rx="2" stroke={ICON_COLOR} strokeWidth="1.7" />
        <path d="M12 22v4M20 22v4M9 26h14" stroke={ICON_COLOR} strokeWidth="1.7" strokeLinecap="round" />
        <rect x="8" y="10" width="3.5" height="9" stroke={ICON_COLOR} strokeWidth="1.4" />
        <rect x="13" y="9" width="3.5" height="10" stroke={ICON_COLOR} strokeWidth="1.4" />
        <rect x="18" y="11" width="3.5" height="8" stroke={ICON_COLOR} strokeWidth="1.4" />
      </svg>
    );
  }

  if (id === 'transport') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect x="3" y="9" width="16" height="11" rx="1.5" stroke={ICON_COLOR} strokeWidth="1.7" />
        <path d="M19 12h5.5l3.5 3.5V20h-9v-8z" stroke={ICON_COLOR} strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="9" cy="22" r="2.5" fill="#FFFFFF" stroke={ICON_COLOR} strokeWidth="1.7" />
        <circle cx="24" cy="22" r="2.5" fill="#FFFFFF" stroke={ICON_COLOR} strokeWidth="1.7" />
        <path d="M8.5 14.5l2 2 3.5-3.5" stroke={ICON_COLOR} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  const icons = {
    academic: GraduationCap,
    'staff-attendance': Users,
    admission: BookOpen,
    'leave-management': LogOut,
    'birthday-calendar': Cake,
    'school-calendar': CalendarClock,
    'video-gallery': Film,
    ptm: ClipboardList,
    'event-gallery': Image,
    'student-attendance': BookUser,
    'school-strength': School,
  };

  const IconComponent = icons[id] || GraduationCap;
  return <IconComponent size={size} color={ICON_COLOR} strokeWidth={1.75} />;
}
