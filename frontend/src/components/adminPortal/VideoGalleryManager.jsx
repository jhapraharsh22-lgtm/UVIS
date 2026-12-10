import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Film, Plus, Trash2, ExternalLink } from 'lucide-react';
import api from '../../api/axios';

export default function VideoGalleryManager({ classes = [] }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    url: '',
    video_date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    class_id: '',
    description: '',
  });

  const fetchVideos = () => {
    setLoading(true);
    api
      .get('/videos')
      .then((res) => setVideos(res.data.videos || []))
      .catch(() => toast.error('Failed to load videos'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/videos', {
        title: form.title.trim(),
        url: form.url.trim(),
        video_date: form.video_date.trim(),
        class_id: form.class_id || null,
        description: form.description.trim(),
      });
      toast.success('Video URL added! Students can now watch it in Videos / Video Gallery.');
      setForm((prev) => ({
        title: '',
        url: '',
        video_date: prev.video_date,
        class_id: '',
        description: '',
      }));
      fetchVideos();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add video');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v) => {
    if (!window.confirm(`Delete video "${v.title}"?`)) return;
    try {
      await api.delete(`/videos/${v.id}`);
      toast.success('Video removed');
      fetchVideos();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete video');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <form
        onSubmit={handleAdd}
        style={{
          padding: 16,
          borderRadius: 14,
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 15, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Film size={17} color="#0E4268" />
          <span>Add School Video URL (YouTube, Vimeo, Drive Link, etc.)</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
          <input
            required
            placeholder="Video Title (e.g. Science Class Lecture)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="admin-input"
          />
          <input
            required
            type="url"
            placeholder="Video URL (https://youtube.com/...)"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="admin-input"
          />
          <input
            placeholder="Date (e.g. Dec 2026)"
            value={form.video_date}
            onChange={(e) => setForm({ ...form, video_date: e.target.value })}
            className="admin-input"
          />
          <select
            value={form.class_id}
            onChange={(e) => setForm({ ...form, class_id: e.target.value })}
            className="admin-input"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.section || ''}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <input
            placeholder="Short description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="admin-input"
            style={{ flex: 1, minWidth: 200 }}
          />
          <button type="submit" disabled={saving} className="admin-btn-navy">
            <Plus size={15} />
            <span>{saving ? 'Adding...' : 'Add Video'}</span>
          </button>
        </div>
      </form>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: 13.5 }}>Loading videos...</p>
      ) : videos.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', borderRadius: 12, border: '1px dashed #CBD5E1', color: '#64748B', fontSize: 13.5 }}>
          No video URLs added yet. Paste a YouTube or video URL above to share it with students.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {videos.map((v) => (
            <div
              key={v.id}
              style={{
                padding: 14,
                borderRadius: 12,
                border: '1px solid #E5E7EB',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                background: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Film size={22} color="#0E4268" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 700, color: '#0E4268', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <span>{v.title}</span> <ExternalLink size={12} />
                  </a>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    {v.video_date || 'School Video'}
                    {v.class_name ? ` • ${v.class_name} ${v.class_section || ''}` : ' • All Classes'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(v)}
                className="admin-btn-outline"
                style={{ padding: 6, color: '#DC2626', flexShrink: 0 }}
                title="Delete video"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
