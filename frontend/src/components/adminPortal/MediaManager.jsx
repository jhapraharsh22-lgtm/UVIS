import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Upload,
  Trash2,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Download,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { formatFileSize, getMediaUrl, uploadMediaFile } from '../../utils/media';

const DOWNLOAD_CATEGORIES = ['Circular', 'Syllabus', 'Datesheet', 'Study Notes', 'Fee Notice', 'General'];

export default function MediaManager({ section = 'downloads', classes = [] }) {
  const isGallery = section === 'gallery';
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: isGallery ? 'Event' : 'Circular',
    event_date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    class_id: '',
  });

  const fetchItems = () => {
    setLoading(true);
    api
      .get(`/media?section=${section}`)
      .then((res) => setItems(res.data.media || []))
      .catch(() => toast.error('Failed to load uploaded files'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, [section]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
    if (!form.title && files.length === 1) {
      const cleanName = files[0].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setForm((prev) => ({ ...prev, title: cleanName }));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFiles.length) {
      toast.error(isGallery ? 'Please select at least one photo' : 'Please select a PDF or photo file');
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      for (let i = 0; i < selectedFiles.length; i += 1) {
        const file = selectedFiles[i];
        const itemTitle =
          selectedFiles.length > 1
            ? `${form.title.trim()} (${i + 1})`
            : form.title.trim();

        await uploadMediaFile({
          file,
          title: itemTitle,
          description: form.description.trim(),
          section,
          category: form.category,
          event_date: form.event_date.trim(),
          class_id: isGallery ? null : form.class_id || null,
          onProgress: setProgress,
        });
      }

      toast.success(
        selectedFiles.length > 1
          ? `${selectedFiles.length} files uploaded and sent to students!`
          : 'Uploaded! Students can now view & download it.'
      );
      setSelectedFiles([]);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setForm((prev) => ({ ...prev, title: '', description: '' }));
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await api.delete(`/media/${item.id}`);
      toast.success('Deleted');
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete file');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <form
        onSubmit={handleUpload}
        style={{
          padding: 16,
          borderRadius: 14,
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          display: 'grid',
          gap: 12,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 15, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Upload size={17} color="#0E4268" />
          <span>
            {isGallery
              ? 'Upload Real Event Photos (No Size Limit)'
              : 'Upload Real PDF or Photo for Students (No Size Limit)'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
          <input
            required
            placeholder={isGallery ? 'Event / Photo Title (e.g. Sports Day)' : 'Document Title (e.g. Exam Datesheet)'}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="admin-input"
          />

          {isGallery ? (
            <input
              placeholder="Event Date (e.g. Dec 2026)"
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="admin-input"
            />
          ) : (
            <>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="admin-input"
              >
                {DOWNLOAD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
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
            </>
          )}

          <input
            placeholder="Short note (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="admin-input"
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px dashed #0E4268',
              background: '#FFFFFF',
              color: '#0E4268',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isGallery ? <ImageIcon size={16} /> : <FileText size={16} />}
            <span>
              {selectedFiles.length
                ? `${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''} selected (${selectedFiles.map((f) => f.name).join(', ')})`
                : isGallery
                  ? 'Choose Real Photo(s)'
                  : 'Choose Real PDF or Photo'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept={isGallery ? 'image/*' : 'application/pdf,image/*'}
              multiple={isGallery}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>

          <button type="submit" disabled={uploading} className="admin-btn-navy">
            <Upload size={15} />
            <span>
              {uploading
                ? progress > 0
                  ? `Uploading ${progress}%...`
                  : 'Uploading...'
                : isGallery
                  ? 'Upload Photo(s)'
                  : 'Send to Students'}
            </span>
          </button>
        </div>
      </form>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: 13.5 }}>Loading uploaded files...</p>
      ) : items.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', borderRadius: 12, border: '1px dashed #CBD5E1', color: '#64748B', fontSize: 13.5 }}>
          {isGallery
            ? 'No real photos uploaded yet. Choose photos above to publish them to the Student Photo Gallery.'
            : 'No real PDFs or photos sent yet. Upload a PDF or photo above to send it to Student Downloads.'}
        </div>
      ) : isGallery ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                overflow: 'hidden',
                background: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <img
                src={getMediaUrl(item.id)}
                alt={item.title}
                onClick={() => setPreviewItem(item)}
                style={{ width: '100%', height: 155, objectFit: 'cover', cursor: 'pointer', background: '#F1F5F9' }}
              />
              <div style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0F2942' }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    {item.event_date || 'School Event'} • {formatFileSize(item.file_size)}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(item)}
                  className="admin-btn-outline"
                  style={{ padding: 6, color: '#DC2626', flexShrink: 0 }}
                  title="Delete photo"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((item) => {
            const isPdf = item.mime_type === 'application/pdf';
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid #E5E7EB',
                  background: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: isPdf ? '#FEE2E2' : '#DBEAFE',
                      color: isPdf ? '#B91C1C' : '#1D4ED8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontWeight: 800,
                      fontSize: 11,
                    }}
                  >
                    {isPdf ? 'PDF' : <ImageIcon size={20} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5, color: '#0F2942' }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                      {item.category || 'Circular'}
                      {item.class_name ? ` • ${item.class_name} ${item.class_section || ''}` : ' • All Classes'}
                      {` • ${item.file_name} (${formatFileSize(item.file_size)})`}
                    </div>
                    {item.description && (
                      <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{item.description}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <a
                    href={getMediaUrl(item.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn-outline"
                    style={{ textDecoration: 'none', padding: '6px 10px', fontSize: 12.5 }}
                  >
                    <ExternalLink size={14} /> View
                  </a>
                  <a
                    href={getMediaUrl(item.id, { download: true })}
                    download={item.file_name}
                    className="admin-btn-navy"
                    style={{ textDecoration: 'none', padding: '6px 10px', fontSize: 12.5 }}
                  >
                    <Download size={14} /> Download
                  </a>
                  <button
                    onClick={() => handleDelete(item)}
                    className="admin-btn-outline"
                    style={{ padding: 6, color: '#DC2626' }}
                    title="Delete file"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 90,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              padding: 16,
              maxWidth: 720,
              width: '100%',
              display: 'grid',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: '#0F2942' }}>{previewItem.title}</div>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>{previewItem.event_date || ''}</div>
              </div>
              <button onClick={() => setPreviewItem(null)} className="admin-btn-outline" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>
            <img
              src={getMediaUrl(previewItem.id)}
              alt={previewItem.title}
              style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 12, background: '#F8FAFC' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
