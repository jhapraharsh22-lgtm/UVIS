export const MAX_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '';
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

export function readFileAsPayload(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }
    if (file.size > MAX_MEDIA_BYTES) {
      reject(new Error(`"${file.name}" is larger than 8 MB. Please choose a smaller photo or PDF.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const inferredMime =
        file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      resolve({
        file_name: file.name,
        mime_type: inferredMime,
        file_size: file.size,
        file_data: String(reader.result || ''),
      });
    };
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}"`));
    reader.readAsDataURL(file);
  });
}
