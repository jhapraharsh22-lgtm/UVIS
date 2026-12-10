import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { BarChart3, Plus, Trash2 } from 'lucide-react';
import clsx from 'clsx';

function computeGradeLetter(obtained, total) {
  const num = parseFloat(obtained);
  const den = parseFloat(total);
  if (!den || isNaN(num)) return '';
  const pct = (num / den) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

export default function GradesManagement() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    student_id: '',
    subject: '',
    exam_type: 'Unit Test',
    marks_obtained: '',
    total_marks: '100',
    grade_letter: '',
    exam_date: new Date().toISOString().split('T')[0],
  });

  const fetchGrades = (classId = selectedClass) => {
    const url = classId ? `/teacher/grades?class_id=${classId}` : '/teacher/grades';
    api.get(url)
      .then(res => setGrades(res.data.grades || []))
      .catch(() => toast.error('Failed to load grades'));
  };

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
    if (!selectedClass) return;
    fetchGrades(selectedClass);
    api.get(`/teacher/classes/${selectedClass}/students`)
      .then(res => {
        const list = res.data.students || [];
        setStudents(list);
        setForm(prev => ({ ...prev, student_id: list[0]?.id || '' }));
      })
      .catch(() => {});
  }, [selectedClass]);

  const handleMarksChange = (field, value) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      next.grade_letter = computeGradeLetter(next.marks_obtained, next.total_marks);
      return next;
    });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedClass || !form.student_id) {
      toast.error('Please select a class and student');
      return;
    }
    setSaving(true);
    try {
      await api.post('/teacher/grades', { ...form, class_id: selectedClass });
      toast.success('Grade recorded!');
      setShowAdd(false);
      setForm(prev => ({
        ...prev,
        subject: '',
        marks_obtained: '',
        grade_letter: '',
      }));
      fetchGrades(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add grade');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grade entry?')) return;
    try {
      await api.delete(`/teacher/grades/${id}`);
      toast.success('Grade deleted');
      fetchGrades(selectedClass);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const gradeColor = (letter) => ({
    'A+': 'text-green-600', A: 'text-green-500', B: 'text-blue-500',
    C: 'text-yellow-600', D: 'text-orange-500', F: 'text-red-500',
  }[letter] || 'text-gray-700');

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Enter Grades</h2>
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
            <Plus className="h-4 w-4" /> Add Grade
          </button>
        </div>
      </div>

      {grades.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No grades recorded for this class yet.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Student', 'Subject', 'Exam', 'Marks', 'Grade', 'Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {grades.map(g => (
                <tr key={g.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{g.student_name}</td>
                  <td className="px-4 py-3 text-gray-700">{g.subject}</td>
                  <td className="px-4 py-3 text-gray-500">{g.exam_type}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{g.marks_obtained}</span>
                    <span className="text-gray-400">/{g.total_marks}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={clsx('font-bold text-base', gradeColor(g.grade_letter))}>{g.grade_letter}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {g.exam_date ? new Date(g.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(g.id)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-bold text-gray-900 text-lg mb-5">Record Student Grade</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <select
                required
                value={form.student_id}
                onChange={e => setForm({ ...form, student_id: e.target.value })}
                className="input-field"
              >
                <option value="">Select Student</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.phone})</option>
                ))}
              </select>
              <input
                required
                placeholder="Subject (e.g. Science)"
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className="input-field"
              />
              <select
                value={form.exam_type}
                onChange={e => setForm({ ...form, exam_type: e.target.value })}
                className="input-field"
              >
                {['Unit Test', 'Mid Term', 'Final Exam', 'Assignment', 'Practical'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Marks"
                  value={form.marks_obtained}
                  onChange={e => handleMarksChange('marks_obtained', e.target.value)}
                  className="input-field"
                />
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Total"
                  value={form.total_marks}
                  onChange={e => handleMarksChange('total_marks', e.target.value)}
                  className="input-field"
                />
                <input
                  required
                  placeholder="Grade"
                  value={form.grade_letter}
                  onChange={e => setForm({ ...form, grade_letter: e.target.value.toUpperCase() })}
                  className="input-field text-center font-bold"
                />
              </div>
              <input
                type="date"
                value={form.exam_date}
                onChange={e => setForm({ ...form, exam_date: e.target.value })}
                className="input-field"
              />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : 'Save Grade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
