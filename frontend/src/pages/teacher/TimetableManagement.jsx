import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Clock, Plus, Trash2 } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayColors = {
  Monday: 'bg-blue-50', Tuesday: 'bg-purple-50', Wednesday: 'bg-green-50',
  Thursday: 'bg-orange-50', Friday: 'bg-pink-50', Saturday: 'bg-yellow-50',
};

export default function TimetableManagement() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [entries, setEntries] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    day_of_week: 'Monday',
    period_number: 1,
    subject: '',
    teacher_id: '',
    start_time: '09:00',
    end_time: '09:45',
  });

  const fetchTimetable = (classId = selectedClass) => {
    if (!classId) return;
    api.get(`/teacher/timetable?class_id=${classId}`)
      .then(res => setEntries(res.data.timetable || []))
      .catch(() => toast.error('Failed to load timetable'));
  };

  useEffect(() => {
    Promise.all([api.get('/teacher/classes'), api.get('/teacher/teachers')])
      .then(([clsRes, tchRes]) => {
        const cls = clsRes.data.classes || [];
        setClasses(cls);
        setTeachers(tchRes.data.teachers || []);
        if (cls.length > 0) setSelectedClass(cls[0].id);
      })
      .catch(() => toast.error('Failed to load data'));
  }, []);

  useEffect(() => {
    fetchTimetable(selectedClass);
  }, [selectedClass]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedClass) {
      toast.error('Select a class first');
      return;
    }
    setSaving(true);
    try {
      await api.post('/teacher/timetable', { ...form, class_id: selectedClass });
      toast.success('Period added!');
      setShowAdd(false);
      setForm(prev => ({ ...prev, subject: '', period_number: prev.period_number + 1 }));
      fetchTimetable(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add period');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/teacher/timetable/${id}`);
      toast.success('Period removed');
      fetchTimetable(selectedClass);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = entries.filter(e => e.day_of_week === day);
    return acc;
  }, {});

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Manage Timetable</h2>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            className="input-field py-2 w-auto"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
            ))}
          </select>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Period
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DAYS.map(day => (
          <div key={day} className={`rounded-xl p-4 ${dayColors[day]}`}>
            <h3 className="font-bold text-gray-700 mb-3">{day}</h3>
            {grouped[day].length === 0 ? (
              <p className="text-xs text-gray-400">No periods scheduled</p>
            ) : (
              <div className="space-y-2">
                {grouped[day].map(p => (
                  <div key={p.id} className="bg-white rounded-lg px-3 py-2.5 shadow-sm flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        <span className="text-xs text-blue-600 mr-1.5">P{p.period_number}</span>
                        {p.subject}
                      </p>
                      <p className="text-xs text-gray-400">{p.teacher_name || 'No teacher assigned'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-600">
                        {p.start_time?.slice(0, 5)} - {p.end_time?.slice(0, 5)}
                      </span>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-bold text-gray-900 text-lg mb-5">Add Timetable Period</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.day_of_week}
                  onChange={e => setForm({ ...form, day_of_week: e.target.value })}
                  className="input-field"
                >
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input
                  required
                  type="number"
                  min="1"
                  max="12"
                  placeholder="Period #"
                  value={form.period_number}
                  onChange={e => setForm({ ...form, period_number: parseInt(e.target.value, 10) || 1 })}
                  className="input-field"
                />
              </div>
              <input
                required
                placeholder="Subject (e.g. English)"
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className="input-field"
              />
              <select
                value={form.teacher_id}
                onChange={e => setForm({ ...form, teacher_id: e.target.value })}
                className="input-field"
              >
                <option value="">Select Teacher (optional)</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.role}{t.subject ? ` - ${t.subject}` : ''})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Start Time</label>
                  <input
                    required
                    type="time"
                    value={form.start_time}
                    onChange={e => setForm({ ...form, start_time: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">End Time</label>
                  <input
                    required
                    type="time"
                    value={form.end_time}
                    onChange={e => setForm({ ...form, end_time: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Adding...' : 'Add Period'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
