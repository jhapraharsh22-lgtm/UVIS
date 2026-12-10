import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, Plus, Trash2, Users, X } from 'lucide-react';

export default function ClassManagement() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', section: '', grade: '' });

  const fetchClasses = () => {
    setLoading(true);
    api.get('/admin/classes')
      .then((res) => setClasses(res.data.classes || []))
      .catch(() => toast.error('Failed to load classes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/classes', form);
      toast.success('Class created!');
      setShowAdd(false);
      setForm({ name: '', section: '', grade: '' });
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create class');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? Students in this class will be unassigned.`)) return;
    try {
      await api.delete(`/admin/classes/${id}`);
      toast.success('Class deleted');
      fetchClasses();
    } catch {
      toast.error('Failed to delete class');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <GraduationCap size={24} color="#9E111B" />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Manage Classes</h2>
        </div>
        <button onClick={() => setShowAdd(true)} className="sp-btn-primary">
          <Plus size={16} />
          <span>Add Class</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {[1, 2, 3].map((i) => <div key={i} className="sp-card" style={{ height: 110, opacity: 0.6 }} />)}
        </div>
      ) : classes.length === 0 ? (
        <div className="sp-card" style={{ textAlign: 'center', padding: '48px 16px', color: '#7B8494' }}>
          <GraduationCap size={42} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
          <p style={{ margin: 0 }}>No classes created yet. Add classes so you can assign students to them.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {classes.map((c) => (
            <div key={c.id} className="sp-card" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                  {c.name} {c.section ? `(${c.section})` : ''}
                </h3>
                {c.grade && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#646D7C' }}>Grade {c.grade}</p>}
                <div style={{ marginTop: 12 }}>
                  <span className="pill-tag" style={{ background: '#FDECEF', color: '#9E111B', gap: 5 }}>
                    <Users size={12} />
                    {c.student_count ?? 0} students
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(c.id, c.name)}
                className="sp-btn-outline"
                style={{ padding: '6px 8px', color: '#DC2626', borderColor: '#FECACA' }}
                title="Delete class"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Add New Class</h3>
              <button onClick={() => setShowAdd(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'grid', gap: 12 }}>
              <input
                required
                placeholder="Class Name (e.g. Class 10)"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="sp-input"
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  placeholder="Section (e.g. A)"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                  className="sp-input"
                />
                <input
                  placeholder="Grade (e.g. 10)"
                  value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value })}
                  className="sp-input"
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setShowAdd(false)} className="sp-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="sp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Creating...' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
