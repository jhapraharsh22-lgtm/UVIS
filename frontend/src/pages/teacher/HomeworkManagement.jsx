import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Trash2, Clock, CheckCircle2, Paperclip, ExternalLink, X } from 'lucide-react';
import { formatFileSize, getMediaUrl, readFileAsPayload } from '../../utils/media';

export default function HomeworkManagement() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    due_date: new Date().toISOString().split('T')[0],
    class_id: '',
  });

  const fetchHomework = (classId = selectedClass) => {
    const url = classId ? `/teacher/homework?class_id=${classId}` : '/teacher/homework';
    api.get(url)
      .then(res => setHomework(res.data.homework || []))
      .catch(() => toast.error('Failed to load homework'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/teacher/classes')
      .then(res => {
        const cls = res.data.classes || [];
        setClasses(cls);
        if (cls.length > 0) {
          setForm(prev => ({ ...prev, class_id: cls[0].id }));
        }
      })
      .catch(() => toast.error('Failed to load classes'));
    fetchHomework('');
  }, []);

  useEffect(() => {
    fetchHomework(selectedClass);
  }, [selectedClass]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.class_id) {
      toast.error('Please select a class');
      return;
    }
    setSaving(true);
    try {
      let attachmentId = null;
      if (attachmentFile) {
        const payload = await readFileAsPayload(attachmentFile);
        const mediaRes = await api.post(
          '/media',
          {
            title: `${form.title.trim()} (${form.subject.trim()})`,
            description: form.description.trim(),
            section: 'homework',
            category: form.subject.trim() || 'Homework',
            class_id: form.class_id,
            ...payload,
          },
          { timeout: 60000 }
        );
        attachmentId = mediaRes.data.media?.id || null;
      }

      await api.post('/teacher/homework', { ...form, attachment_id: attachmentId });
      toast.success('Homework assigned!');
      setShowAdd(false);
      setAttachmentFile(null);
      setForm(prev => ({
        title: '',
        subject: '',
        description: '',
        due_date: new Date().toISOString().split('T')[0],
        class_id: prev.class_id,
      }));
      fetchHomework(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign homework');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.delete(`/teacher/homework/${id}`);
      toast.success('Homework deleted');
      fetchHomework(selectedClass);
    } catch {
      toast.error('Failed to delete homework');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <BookOpen className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Manage Homework</h2>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            className="input-field py-2 w-auto"
          >
            <option value="">All Classes</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} {c.section || ''}
              </option>
            ))}
          </select>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" /> Assign Homework
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : homework.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No homework assigned yet. Click "Assign Homework" to create one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {homework.map(hw => (
            <div key={hw.id} className="card flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{hw.title}</h3>
                  <span className="badge bg-blue-50 text-blue-700">{hw.subject}</span>
                  {hw.class_name && (
                    <span className="badge bg-gray-100 text-gray-700">
                      {hw.class_name} {hw.section || ''}
                    </span>
                  )}
                </div>
                {hw.description && <p className="text-sm text-gray-600 mt-1">{hw.description}</p>}
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Due: {new Date(hw.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1 text-green-600 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {hw.done_count || 0} / {hw.total_students || 0} completed
                  </span>
                  {hw.attachment_id && (
                    <a
                      href={getMediaUrl(hw.attachment_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 font-medium hover:underline"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      <span>{hw.attachment_name || 'Attachment'}</span>
                      {hw.attachment_size ? ` (${formatFileSize(hw.attachment_size)})` : ''}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(hw.id, hw.title)}
                className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete homework"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-bold text-gray-900 text-lg mb-5">Assign Homework</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <select
                required
                value={form.class_id}
                onChange={e => setForm({ ...form, class_id: e.target.value })}
                className="input-field"
              >
                <option value="">Select Class</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section || ''}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Homework Title (e.g. Chapter 4 Exercises)"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
              <input
                required
                placeholder="Subject (e.g. Mathematics)"
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className="input-field"
              />
              <textarea
                placeholder="Instructions / Description (optional)"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="input-field resize-none"
                rows={3}
              />
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Due Date</label>
                <input
                  required
                  type="date"
                  value={form.due_date}
                  onChange={e => setForm({ ...form, due_date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Attach Photo or PDF (Optional, Max 8 MB)
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-blue-400 bg-blue-50/40 text-xs font-medium text-blue-700 cursor-pointer hover:bg-blue-50">
                    <Paperclip className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {attachmentFile ? attachmentFile.name : 'Choose Photo or PDF...'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                      onChange={e => setAttachmentFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {attachmentFile && (
                    <button
                      type="button"
                      onClick={() => setAttachmentFile(null)}
                      className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100"
                      title="Remove attachment"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowAdd(false); setAttachmentFile(null); }} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Assigning...' : 'Assign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
