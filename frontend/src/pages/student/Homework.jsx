import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { BookOpen, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';

export default function Homework() {
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null);

  const fetchHomework = () => {
    api.get('/student/homework')
      .then(res => setHomework(res.data.homework))
      .catch(() => toast.error('Failed to load homework'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHomework(); }, []);

  const markDone = async (id) => {
    setMarking(id);
    try {
      await api.patch(`/student/homework/${id}/done`);
      toast.success('Homework marked as done! ✅');
      fetchHomework();
    } catch {
      toast.error('Failed to update');
    } finally {
      setMarking(null);
    }
  };

  const pending = homework.filter(h => h.my_status !== 'done');
  const done = homework.filter(h => h.my_status === 'done');

  if (loading) return <div className="p-6"><div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}</div></div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Homework</h2>
        <span className="badge bg-orange-100 text-orange-700">{pending.length} pending</span>
      </div>

      {/* Pending */}
      {pending.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Pending</h3>
          <div className="space-y-3">
            {pending.map(hw => (
              <div key={hw.id} className="card border-l-4 border-orange-400 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{hw.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{hw.subject}</p>
                  {hw.description && <p className="text-sm text-gray-600 mt-1">{hw.description}</p>}
                  <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                    <Clock className="h-3 w-3" />
                    Due: {new Date(hw.due_date).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                  </div>
                </div>
                <button
                  onClick={() => markDone(hw.id)}
                  disabled={marking === hw.id}
                  className="btn-primary text-sm py-1.5 px-4 flex-shrink-0"
                >
                  {marking === hw.id ? '...' : 'Mark Done'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed */}
      {done.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Completed</h3>
          <div className="space-y-3">
            {done.map(hw => (
              <div key={hw.id} className="card border-l-4 border-green-400 opacity-70 flex items-start gap-4">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-700 line-through">{hw.title}</p>
                  <p className="text-xs text-gray-400">{hw.subject}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {homework.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No homework assigned yet.</p>
        </div>
      )}
    </div>
  );
}
