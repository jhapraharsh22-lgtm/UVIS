import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Trash2, Paperclip, ExternalLink, Calendar, X } from 'lucide-react';
import api from '../../api/axios';
import { formatFileSize, getMediaUrl, readFileAsPayload } from '../../utils/media';

export default function ClassworkManagement() {
  const fileInputRef = useRef(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [form, setForm] = useState({
    class_id: '',
    subject: '',
    topic: '',
    summary: '',
    work_date: new Date().toISOString().split('T')[0],
  });

  const fetchClasswork = (classId = selectedClass) => {
    const url = classId ? `/classwork?class_id=${classId}` : '/classwork';
    api
      .get(url)
      .then((res) => setItems(res.data.classwork || []))
      .catch(() => toast.error('Failed to load classwork'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api
      .get('/teacher/classes')
      .then((res) => {
        const cls = res.data.classes || [];
        setClasses(cls);
        if (cls.length > 0) {
          setForm((prev) => ({ ...prev, class_id: cls[0].id }));
        }
      })
      .catch(() => toast.error('Failed to load classes'));
    fetchClasswork('');
  }, []);

  useEffect(() => {
    fetchClasswork(selectedClass);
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
            title: `${form.topic.trim()} (${form.subject.trim()})`,
            description: form.summary.trim(),
            section: 'classwork',
            category: form.subject.trim() || 'Classwork',
            class_id: form.class_id,
            ...payload,
          },
          { timeout: 60000 }
        );
        attachmentId = mediaRes.data.media?.id || null;
      }

      await api.post('/classwork', { ...form, attachment_id: attachmentId });
      toast.success('Classwork sent to students!');
      setShowAdd(false);
      setAttachmentFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setForm((prev) => ({
        class_id: prev.class_id,
        subject: '',
        topic: '',
        summary: '',
        work_date: new Date().toISOString().split('T')[0],
      }));
      fetchClasswork(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to send classwork');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete classwork "${item.topic}"?`)) return;
    try {
      await api.delete(`/classwork/${item.id}`);
      toast.success('Classwork deleted');
      fetchClasswork(selectedClass);
    } catch {
      toast.error('Failed to delete classwork');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={22} color="#0E4268" />
          <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: '#0F2942' }}>Daily Classwork</h3>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="admin-input"
            style={{ width: 'auto' }}
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.section || ''}
              </option>
            ))}
          </select>
          <button onClick={() => setShowAdd(true)} className="admin-btn-navy">
            <Plus size={15} />
            <span>Send Classwork</span>
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: 13.5 }}>Loading classwork...</p>
      ) : items.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', borderRadius: 12, border: '1px dashed #CBD5E1', color: '#64748B', fontSize: 13.5 }}>
          No classwork sent yet. Click <strong>Send Classwork</strong> to share today&apos;s lesson notes, photos, or PDFs with students.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((cw) => (
            <div
              key={cw.id}
              style={{
                padding: 14,
                borderRadius: 12,
                border: '1px solid #E5E7EB',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                background: '#FFFFFF',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: '#0F2942' }}>{cw.topic}</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#F3E8FF', color: '#7E22CE' }}>
                    {cw.subject}
                  </span>
                  {cw.class_name && (
                    <span style={{ fontSize: 11.5, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: '#F1F5F9', color: '#475569' }}>
                      {cw.class_name} {cw.class_section || ''}
                    </span>
                  )}
                </div>
                {cw.summary && <p style={{ margin: '6px 0 0', fontSize: 13.5, color: '#475569' }}>{cw.summary}</p>}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 8, fontSize: 12, color: '#64748B' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={13} />
                    {new Date(cw.work_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  {cw.attachment_id && (
                    <a
                      href={getMediaUrl(cw.attachment_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#1D4ED8', fontWeight: 600, textDecoration: 'none' }}
                    >
                      <Paperclip size={13} />
                      <span>{cw.attachment_name || 'Attachment'}</span>
                      {cw.attachment_size ? ` (${formatFileSize(cw.attachment_size)})` : ''}
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(cw)}
                className="admin-btn-outline"
                style={{ padding: 6, color: '#DC2626' }}
                title="Delete classwork"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div
          onClick={() => { setShowAdd(false); setAttachmentFile(null); }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 80,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              padding: 22,
              width: '100%',
              maxWidth: 440,
              display: 'grid',
              gap: 14,
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0F2942' }}>Send Classwork</h3>
              <button onClick={() => { setShowAdd(false); setAttachmentFile(null); }} className="admin-btn-outline" style={{ padding: 5 }}>
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'grid', gap: 12 }}>
              <select
                required
                value={form.class_id}
                onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                className="admin-input"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section || ''}
                  </option>
                ))}
              </select>

              <input
                required
                placeholder="Subject (e.g. Mathematics)"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="admin-input"
              />

              <input
                required
                placeholder="Topic / Lesson Covered Today"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="admin-input"
              />

              <textarea
                rows={3}
                placeholder="Classwork summary / board notes (optional)"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="admin-input"
                style={{ resize: 'vertical' }}
              />

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748B', marginBottom: 4 }}>Date</label>
                <input
                  required
                  type="date"
                  value={form.work_date}
                  onChange={(e) => setForm({ ...form, work_date: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                  Attach Photo or PDF (Optional, Max 8 MB)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <label
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px dashed #0E4268',
                      background: '#F8FAFC',
                      color: '#0E4268',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Paperclip size={15} />
                    <span>{attachmentFile ? attachmentFile.name : 'Choose Photo or PDF...'}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                      onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                      style={{ display: 'none' }}
                    />
                  </label>
                  {attachmentFile && (
                    <button
                      type="button"
                      onClick={() => { setAttachmentFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                      className="admin-btn-outline"
                      style={{ padding: 6 }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => { setShowAdd(false); setAttachmentFile(null); }} className="admin-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="admin-btn-navy" style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Sending...' : 'Send Classwork'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
