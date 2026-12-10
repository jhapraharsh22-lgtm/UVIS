import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ClipboardCheck } from 'lucide-react';
import clsx from 'clsx';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/attendance')
      .then(res => setRecords(res.data.attendance))
      .catch(() => toast.error('Failed to load attendance'))
      .finally(() => setLoading(false));
  }, []);

  const present = records.filter(r => r.status === 'present').length;
  const absent  = records.filter(r => r.status === 'absent').length;
  const late    = records.filter(r => r.status === 'late').length;
  const pct     = records.length ? Math.round((present / records.length) * 100) : 0;

  const statusColor = { present: 'bg-green-500', absent: 'bg-red-400', late: 'bg-yellow-400' };
  const badgeColor  = { present: 'bg-green-100 text-green-700', absent: 'bg-red-100 text-red-700', late: 'bg-yellow-100 text-yellow-700' };

  if (loading) return <div className="p-6 animate-pulse"><div className="h-32 bg-gray-100 rounded-xl mb-4" /></div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardCheck className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
      </div>

      {/* Summary */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-gray-700">Overall Attendance</span>
          <span className={clsx('text-2xl font-bold', pct >= 75 ? 'text-green-600' : 'text-red-600')}>{pct}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div
            className={clsx('h-3 rounded-full transition-all', pct >= 75 ? 'bg-green-500' : 'bg-red-400')}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex gap-6 mt-4 text-sm">
          <span className="text-green-600 font-medium">✓ {present} Present</span>
          <span className="text-red-500 font-medium">✗ {absent} Absent</span>
          {late > 0 && <span className="text-yellow-600 font-medium">⏰ {late} Late</span>}
        </div>
      </div>

      {/* Records */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">Recent Records</h3>
        <div className="space-y-2">
          {records.map(r => (
            <div key={r.date} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`h-2.5 w-2.5 rounded-full ${statusColor[r.status]}`} />
                <span className="text-sm text-gray-700">
                  {new Date(r.date).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}
                </span>
              </div>
              <span className={`badge ${badgeColor[r.status]}`}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
