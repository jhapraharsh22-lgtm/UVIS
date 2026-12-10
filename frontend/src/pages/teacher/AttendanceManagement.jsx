import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ClipboardCheck, Check, X, Clock, Save } from 'lucide-react';
import clsx from 'clsx';

export default function AttendanceManagement() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/teacher/classes')
      .then(res => {
        const cls = res.data.classes || [];
        setClasses(cls);
        if (cls.length > 0) setSelectedClass(cls[0].id);
      })
      .catch(() => toast.error('Failed to load classes'));
  }, []);

  useEffect(() => {
    if (!selectedClass || !date) return;
    setLoading(true);
    Promise.all([
      api.get(`/teacher/classes/${selectedClass}/students`),
      api.get(`/teacher/attendance?class_id=${selectedClass}&date=${date}`),
    ])
      .then(([studRes, attRes]) => {
        const studList = studRes.data.students || [];
        const existing = attRes.data.attendance || [];
        const existingMap = {};
        existing.forEach(a => { existingMap[a.student_id] = a.status; });

        const initial = {};
        studList.forEach(s => {
          initial[s.id] = existingMap[s.id] || 'present';
        });
        setStudents(studList);
        setStatuses(initial);
      })
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  }, [selectedClass, date]);

  const markAll = (status) => {
    const next = {};
    students.forEach(s => { next[s.id] = status; });
    setStatuses(next);
  };

  const handleSave = async () => {
    if (students.length === 0) return;
    setSaving(true);
    try {
      const attendance = students.map(s => ({
        student_id: s.id,
        status: statuses[s.id] || 'present',
      }));
      await api.post('/teacher/attendance', { class_id: selectedClass, date, attendance });
      toast.success('Attendance saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const counts = Object.values(statuses).reduce(
    (acc, st) => { acc[st] = (acc[st] || 0) + 1; return acc; },
    { present: 0, absent: 0, late: 0 }
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Mark Attendance</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            className="input-field py-2 w-auto"
          >
            {classes.length === 0 && <option value="">No classes</option>}
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input-field py-2 w-auto"
          />
        </div>
      </div>

      {students.length > 0 && (
        <div className="card mb-5 flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex gap-4 text-sm font-medium">
            <span className="text-green-600">Present: {counts.present}</span>
            <span className="text-red-500">Absent: {counts.absent}</span>
            <span className="text-yellow-600">Late: {counts.late}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => markAll('present')} className="btn-secondary text-xs py-1.5 px-3">
              All Present
            </button>
            <button onClick={() => markAll('absent')} className="btn-secondary text-xs py-1.5 px-3">
              All Absent
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 text-sm py-1.5 px-4">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : students.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <ClipboardCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No students found in this class.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden divide-y divide-gray-100">
          {students.map((student, idx) => {
            const current = statuses[student.id] || 'present';
            return (
              <div key={student.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">
                    <span className="text-gray-400 mr-2 text-xs">{idx + 1}.</span>
                    {student.name}
                  </p>
                  <p className="text-xs text-gray-400">{student.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { key: 'present', label: 'Present', icon: Check, active: 'bg-green-600 text-white border-green-600' },
                    { key: 'absent', label: 'Absent', icon: X, active: 'bg-red-500 text-white border-red-500' },
                    { key: 'late', label: 'Late', icon: Clock, active: 'bg-yellow-500 text-white border-yellow-500' },
                  ].map(({ key, label, icon: Icon, active }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatuses(prev => ({ ...prev, [student.id]: key }))}
                      className={clsx(
                        'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                        current === key ? active : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
