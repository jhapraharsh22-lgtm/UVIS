import api from '../api/axios';

const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB chunks prevent proxy & DB connection drops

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

async function postChunkWithRetry(mediaId, idx, slice, totalSize, uploadedBefore, onProgress) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await api.post(`/media/${mediaId}/chunk/${idx}`, slice, {
        headers: { 'Content-Type': 'application/octet-stream' },
        timeout: 120000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        onUploadProgress: (evt) => {
          if (onProgress && totalSize) {
            const loaded = Math.min(totalSize, uploadedBefore + (evt.loaded || 0));
            onProgress(Math.min(99, Math.round((loaded * 100) / totalSize)));
          }
        },
      });
      return;
    } catch (err) {
      lastErr = err;
      if (err.response?.status && err.response.status >= 400 && err.response.status < 500) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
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

  // Fast single upload for small files <= 2 MB
  if (file.size <= CHUNK_SIZE) {
    const res = await api.post('/media/raw', file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-Media-Meta': encodeURIComponent(JSON.stringify(meta)),
      },
      timeout: 120000,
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

  // Reliable 2 MB chunked upload for large photos, PDFs, & videos
  const initRes = await api.post('/media/init', {
    ...meta,
    file_size: file.size,
    chunk_size: CHUNK_SIZE,
  });
  const media = initRes.data.media;
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  try {
    for (let idx = 0; idx < totalChunks; idx += 1) {
      const start = idx * CHUNK_SIZE;
      const end = Math.min(file.size, start + CHUNK_SIZE);
      const slice = file.slice(start, end);
      await postChunkWithRetry(media.id, idx, slice, file.size, start, onProgress);
    }

    const doneRes = await api.post(`/media/${media.id}/complete`);
    if (onProgress) onProgress(100);
    return doneRes.data.media;
  } catch (err) {
    await api.delete(`/media/${media.id}`).catch(() => {});
    throw err;
  }
}
