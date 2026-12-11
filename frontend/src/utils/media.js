import api from '../api/axios';

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '';
  if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

export function getMediaUrl(id, { download = false } = {}) {
  if (!id) return '';
  const token = localStorage.getItem('token') || '';
  const params = new URLSearchParams();
  if (download) params.set('download', '1');
  if (token) params.set('token', token);
  const qs = params.toString();
  return `/api/media/${id}${qs ? `?${qs}` : ''}`;
}

export function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }
    return /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)
      ? `https://www.youtube.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

export async function uploadMediaFile({
  file,
  title,
  description = '',
  section = 'downloads',
  category = 'General',
  event_date = '',
  class_id = null,
  onProgress,
}) {
  if (!file) throw new Error('No file selected');

  const meta = {
    title,
    description,
    section,
    category,
    event_date,
    class_id: class_id || null,
    file_name: file.name,
    mime_type: file.type || 'application/octet-stream',
  };

  const res = await api.post('/media/raw', file, {
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'X-Media-Meta': encodeURIComponent(JSON.stringify(meta)),
    },
    timeout: 0,
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });

  return res.data.media;
}
