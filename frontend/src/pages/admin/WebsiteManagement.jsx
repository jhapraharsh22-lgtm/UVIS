import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Globe, Plus, Trash2, ExternalLink, X } from 'lucide-react';

export default function WebsiteManagement() {
  const [websites, setWebsites] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', url: '', description: '', category: 'General' });
  const [saving, setSaving] = useState(false);

  const CATEGORIES = ['General', 'Library', 'Portal', 'Exam', 'Sports', 'Other'];

  const fetchWebsites = () => {
    api.get('/admin/websites')
      .then((res) => setWebsites(res.data.websites || []))
      .catch(() => toast.error('Failed to load websites'));
  };

  useEffect(() => { fetchWebsites(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/websites', form);
      toast.success('Website added!');
      setShowAdd(false);
      setForm({ name: '', url: '', description: '', category: 'General' });
      fetchWebsites();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add website');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}"?`)) return;
    try {
      await api.delete(`/admin/websites/${id}`);
      toast.success('Website removed');
      fetchWebsites();
    } catch {
      toast.error('Failed to remove');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Globe size={24} color="#9E111B" />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>School Websites</h2>
        </div>
        <button onClick={() => setShowAdd(true)} className="sp-btn-primary">
          <Plus size={16} />
          <span>Add Website</span>
        </button>
      </div>

      <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#646D7C' }}>
        Approved websites added here appear in the Student Portal under School Websites and open in the browser.
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {websites.map((w) => (
          <div key={w.id} className="sp-card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: '#E6F0FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Globe size={22} color="#1D6FE8" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{w.name}</span>
                <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B' }}>{w.category}</span>
              </div>
              <a
                href={w.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#1D4ED8', marginTop: 3, textDecoration: 'none' }}
              >
                <span>{w.url.length > 55 ? w.url.slice(0, 55) + '...' : w.url}</span>
                <ExternalLink size={12} />
              </a>
              {w.description && <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#646D7C' }}>{w.description}</p>}
            </div>
            <button
              onClick={() => handleDelete(w.id, w.name)}
              className="sp-btn-outline"
              style={{ padding: '7px 9px', color: '#DC2626', borderColor: '#FECACA' }}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {websites.length === 0 && (
          <div className="sp-card" style={{ textAlign: 'center', padding: '48px 16px', color: '#7B8494' }}>
            <Globe size={42} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
            <p style={{ margin: 0 }}>No websites added yet.</p>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Add School Website</h3>
              <button onClick={() => setShowAdd(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'grid', gap: 12 }}>
              <input required placeholder="Website Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sp-input" />
              <input required placeholder="https://..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="sp-input" type="url" />
              <textarea placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sp-input" rows={2} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sp-input">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setShowAdd(false)} className="sp-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" disabled={saving} className="sp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{saving ? 'Adding...' : 'Add Website'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
