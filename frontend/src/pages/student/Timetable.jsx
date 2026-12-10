import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Clock } from 'lucide-react';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dayColors = {
  Monday:'bg-blue-50', Tuesday:'bg-purple-50', Wednesday:'bg-green-50',
  Thursday:'bg-orange-50', Friday:'bg-pink-50', Saturday:'bg-yellow-50',
};

export default function Timetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/timetable')
      .then(res => setTimetable(res.data.timetable))
      .catch(() => toast.error('Failed to load timetable'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = timetable.filter(t => t.day_of_week === day);
    return acc;
  }, {});

  if (loading) return <div className="p-6 animate-pulse"><div className="h-64 bg-gray-100 rounded-xl" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Timetable</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DAYS.map(day => (
          <div key={day} className={`rounded-xl p-4 ${dayColors[day]}`}>
            <h3 className="font-bold text-gray-700 mb-3">{day}</h3>
            {grouped[day].length === 0 ? (
              <p className="text-xs text-gray-400">No classes</p>
            ) : (
              <div className="space-y-2">
                {grouped[day].map(p => (
                  <div key={p.id} className="bg-white rounded-lg px-3 py-2 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{p.subject}</p>
                      <p className="text-xs text-gray-400">{p.teacher_name || 'TBA'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-600">{p.start_time?.slice(0,5)}</p>
                      <p className="text-xs text-gray-400">{p.end_time?.slice(0,5)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
