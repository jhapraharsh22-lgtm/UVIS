import React from 'react';
import {
  Home,
  FileText,
  Globe,
  CalendarCheck2,
  CalendarHeart,
  MessageSquareMore,
  Utensils,
  BookOpen,
  Users,
  Image,
  MessageCircleHeart,
  CalendarDays,
  ClipboardCheck,
  Download,
  Bus,
  Award,
  FileSpreadsheet,
  Film,
} from 'lucide-react';

export function ModuleIcon({ id, color = 'currentColor', size = 22, variant = 'quick' }) {
  if (id === 'fees') {
    return (
      <span
        style={{
          fontSize: variant === 'sidebar' ? 16 : 23,
          fontWeight: 800,
          lineHeight: 1,
          color,
          width: size,
          textAlign: 'center',
          display: 'inline-block',
        }}
      >
        ₹
      </span>
    );
  }

  if (id === 'report-card' && variant === 'quick') {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `2px solid ${color}`,
          borderRadius: 5,
          width: 24,
          height: 26,
          fontSize: 11,
          fontWeight: 800,
          color,
          background: '#FFFFFF',
        }}
      >
        A+
      </div>
    );
  }

  const icons = {
    home: Home,
    homework: FileText,
    websites: Globe,
    attendance: CalendarCheck2,
    leaves: CalendarHeart,
    remarks: MessageSquareMore,
    'meal-menu': Utensils,
    classwork: BookOpen,
    ptm: Users,
    gallery: Image,
    videos: Film,
    feedback: MessageCircleHeart,
    timetable: CalendarDays,
    exams: ClipboardCheck,
    downloads: Download,
    'bus-tracking': Bus,
    achievement: Award,
    'report-card': FileSpreadsheet,
  };

  const IconComponent = icons[id] || FileText;
  return <IconComponent size={size} color={color} strokeWidth={2.1} />;
}
