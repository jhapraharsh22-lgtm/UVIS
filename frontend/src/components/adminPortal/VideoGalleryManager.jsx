import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Film, Plus, Trash2, ExternalLink, Upload, Link2, Download } from 'lucide-react';
import api from '../../api/axios';
import { formatFileSize, getMediaUrl, uploadMediaFile } from '../../utils/media';

export default function VideoGalleryManager({ classes = [] }) {
  const fileInputRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState('url'); // 'url' | 'file'
  const [videoFile, setVideoFile] = useState(null);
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

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setVideoFile(file);
    if (file && !form.title) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setForm((prev) => ({ ...prev, title: cleanName }));
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (mode === 'file' && !videoFile) {
      toast.error('Please select a video file to upload');
      return;
    }
    if (mode === 'url' && !form.url.trim()) {
      toast.error('Please enter a video URL');
      return;
    }

    setSaving(true);
    setProgress(0);
    try {
      let mediaId = null;
      if (mode === 'file' && videoFile) {
        const media = await uploadMediaFile({
          file: videoFile,
          title: form.title.trim(),
          description: form.description.trim(),
          section: 'videos',
          category: 'Video',
          event_date: form.video_date.trim(),
          class_id: form.class_id || null,
          onProgress: setProgress,
        });
        mediaId = media?.id || null;
      }

      await api.post('/videos', {
        title: form.title.trim(),
        url: mode === 'url' ? form.url.trim() : '',
        media_id: mediaId,
        video_date: form.video_date.trim(),
        class_id: form.class_id || null,
        description: form.description.trim(),
      });

      toast.success(
        mode === 'file'
          ? 'Video file uploaded! Students can now watch it in Videos.'
          : 'Video URL added! Students can now watch it in Videos.'
      );
      setVideoFile(null);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setForm((prev) => ({
        title: '',
        url: '',
        video_date: prev.video_date,
        class_id: '',
        description: '',
      }));
      fetchVideos();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add video');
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
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Film size={17} color="#0E4268" />
            <span>Add School Video (Video Link or Video File)</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setMode('url')}
              className={mode === 'url' ? 'admin-btn-navy' : 'admin-btn-outline'}
              style={{ padding: '6px 12px', fontSize: 12.5 }}
            >
              <Link2 size={14} /> Video URL
            </button>
            <button
              type="button"
              onClick={() => setMode('file')}
              className={mode === 'file' ? 'admin-btn-navy' : 'admin-btn-outline'}
              style={{ padding: '6px 12px', fontSize: 12.5 }}
            >
              <Upload size={14} /> Upload Video File
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
          <input
            required
            placeholder="Video Title (e.g. Science Class Lecture)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="admin-input"
          />

          {mode === 'url' ? (
            <input
              required
              type="url"
              placeholder="Video URL (https://youtube.com/...)"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="admin-input"
            />
          ) : (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px dashed #0E4268',
                background: '#FFFFFF',
                color: '#0E4268',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Upload size={15} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {videoFile
                  ? `${videoFile.name} (${formatFileSize(videoFile.size)})`
                  : 'Choose Real Video File'}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
          )}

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
            {mode === 'file' ? <Upload size={15} /> : <Plus size={15} />}
            <span>
              {saving
                ? mode === 'file' && progress > 0
                  ? `Uploading ${progress}%...`
                  : 'Saving...'
                : mode === 'file'
                  ? 'Upload Video'
                  : 'Add Video'}
            </span>
          </button>
        </div>
      </form>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: 13.5 }}>Loading videos...</p>
      ) : videos.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', borderRadius: 12, border: '1px dashed #CBD5E1', color: '#64748B', fontSize: 13.5 }}>
          No videos added yet. Share a video link or upload a video file above for students.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {videos.map((v) => (
            <div
              key={v.id}
              style={{
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                overflow: 'hidden',
                background: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {v.media_id && (
                <video
                  controls
                  preload="metadata"
                  src={getMediaUrl(v.media_id)}
                  style={{ width: '100%', maxHeight: 190, background: '#0F172A' }}
                />
              )}
              <div style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
                  {!v.media_id && <Film size={22} color="#0E4268" style={{ flexShrink: 0, marginTop: 2 }} />}
                  <div style={{ minWidth: 0 }}>
                    {v.url ? (
                      <a
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontWeight: 700, color: '#0E4268', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        <span>{v.title}</span> <ExternalLink size={12} />
                      </a>
                    ) : (
                      <div style={{ fontWeight: 700, color: '#0F2942' }}>{v.title}</div>
                    )}
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                      {v.video_date || 'School Video'}
                      {v.class_name ? ` • ${v.class_name} ${v.class_section || ''}` : ' • All Classes'}
                      {v.media_size ? ` • ${formatFileSize(v.media_size)}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {v.media_id && (
                    <a
                      href={getMediaUrl(v.media_id, { download: true })}
                      download={v.media_name || 'video.mp4'}
                      className="admin-btn-outline"
                      style={{ padding: 6, textDecoration: 'none' }}
                      title="Download video"
                    >
                      <Download size={14} />
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(v)}
                    className="admin-btn-outline"
                    style={{ padding: 6, color: '#DC2626' }}
                    title="Delete video"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
