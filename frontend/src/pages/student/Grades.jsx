import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { BarChart3 } from 'lucide-react';
import clsx from 'clsx';

export default function Grades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/grades')
      .then(res => setGrades(res.data.grades))
      .catch(() => toast.error('Failed to load grades'))
      .finally(() => setLoading(false));
  }, []);

  const gradeColor = (letter) => ({
    'A+':'text-green-600', A:'text-green-500', B:'text-blue-500',
    C:'text-yellow-600', D:'text-orange-500', F:'text-red-500'
  }[letter] || 'text-gray-600');

  if (loading) return <div className="p-6 animate-pulse"><div className="h-64 bg-gray-100 rounded-xl" /></div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Grades</h2>
      </div>

      {grades.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No grades recorded yet.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Subject','Exam','Marks','Grade','Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {grades.map((g, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{g.subject}</td>
                  <td className="px-4 py-3 text-gray-500">{g.exam_type}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{g.marks_obtained}</span>
                    <span className="text-gray-400">/{g.total_marks}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={clsx('font-bold text-lg', gradeColor(g.grade_letter))}>{g.grade_letter}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {g.exam_date ? new Date(g.exam_date).toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
