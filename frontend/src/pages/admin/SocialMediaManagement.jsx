import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Link2, Plus, Trash2, ExternalLink, X } from 'lucide-react';

const PLATFORMS = [
  { name: 'Instagram', icon: '📸' },
  { name: 'YouTube', icon: '▶️' },
  { name: 'Facebook', icon: '👍' },
  { name: 'Twitter/X', icon: '🐦' },
  { name: 'WhatsApp', icon: '💬' },
  { name: 'Website', icon: '🌐' },
  { name: 'LinkedIn', icon: '💼' },
  { name: 'Other', icon: '🔗' },
];

export default function SocialMediaManagement({ onChanged }) {
  const outletCtx = useOutletContext() || {};
  const [links, setLinks] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ platform: 'Instagram', url: '', handle: '', display_order: 0 });
  const [saving, setSaving] = useState(false);

  const fetchLinks = () => {
    api.get('/admin/social-links')
      .then((res) => setLinks(res.data.social_links || []))
      .catch(() => toast.error('Failed to load social links'));
  };

  useEffect(() => { fetchLinks(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/social-links', form);
      toast.success('Social link added!');
      setShowAdd(false);
      setForm({ platform: 'Instagram', url: '', handle: '', display_order: 0 });
      fetchLinks();
      outletCtx.refreshSocialLinks?.();
      onChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, platform) => {
    if (!window.confirm(`Remove ${platform}?`)) return;
    try {
      await api.delete(`/admin/social-links/${id}`);
      toast.success('Removed');
      fetchLinks();
      outletCtx.refreshSocialLinks?.();
      onChanged?.();
    } catch {
      toast.error('Failed');
    }
  };

  const getEmoji = (platform) => PLATFORMS.find((p) => p.name === platform)?.icon || '🔗';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link2 size={24} color="#9E111B" />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Social Media Column</h2>
        </div>
        <button onClick={() => setShowAdd(true)} className="sp-btn-primary">
          <Plus size={16} />
          <span>Add Link</span>
        </button>
      </div>

      <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#646D7C' }}>
        These links appear under <strong>School Online</strong> in the sidebar for all students, teachers, and staff.
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {links.map((l) => (
          <div key={l.id} className="sp-card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 26 }}>{getEmoji(l.platform)}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{l.platform}</div>
              {l.handle && <div style={{ fontSize: 13, color: '#646D7C' }}>@{l.handle.replace(/^@/, '')}</div>}
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#1D4ED8', marginTop: 2, textDecoration: 'none' }}
              >
                <span>{l.url.length > 50 ? l.url.slice(0, 50) + '...' : l.url}</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <button
              onClick={() => handleDelete(l.id, l.platform)}
              className="sp-btn-outline"
              style={{ padding: '7px 9px', color: '#DC2626', borderColor: '#FECACA' }}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {links.length === 0 && (
          <div className="sp-card" style={{ textAlign: 'center', padding: '48px 16px', color: '#7B8494' }}>
            <Link2 size={42} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
            <p style={{ margin: 0 }}>No social media links added yet.</p>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Add Social Media Link</h3>
              <button onClick={() => setShowAdd(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'grid', gap: 12 }}>
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="sp-input">
                {PLATFORMS.map((p) => <option key={p.name} value={p.name}>{p.icon} {p.name}</option>)}
              </select>
              <input required placeholder="Profile URL (https://...)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="sp-input" type="url" />
              <input placeholder="Handle / Username (e.g. @schoolname)" value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} className="sp-input" />
              <input type="number" placeholder="Display order (0 = first)" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value, 10) || 0 })} className="sp-input" />
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setShowAdd(false)} className="sp-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" disabled={saving} className="sp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{saving ? 'Adding...' : 'Add Link'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
