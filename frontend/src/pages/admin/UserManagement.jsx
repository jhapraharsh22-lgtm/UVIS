import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, Plus, Trash2, Pencil, Search, X } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const ROLES = ['student', 'teacher', 'coordinator', 'supervisor', 'admin'];

const rolePillStyle = {
  student: { bg: '#DCFCE7', color: '#15803D' },
  teacher: { bg: '#DBEAFE', color: '#1D4ED8' },
  coordinator: { bg: '#F3E8FF', color: '#7E22CE' },
  supervisor: { bg: '#FFEDD5', color: '#C2410C' },
  admin: { bg: '#FDECEF', color: '#9E111B' },
};

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || '';

  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState(initialRole);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;
  const [modalMode, setModalMode] = useState(null); // null | 'add' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', role: 'student', class_id: '', subject: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFilterRole(searchParams.get('role') || '');
  }, [searchParams]);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([api.get('/admin/users'), api.get('/admin/classes')])
      .then(([u, c]) => {
        setUsers(u.data.users || []);
        setClasses(c.data.classes || []);
      })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const selectRoleTab = (role) => {
    setFilterRole(role);
    setPage(1);
    if (role) setSearchParams({ role });
    else setSearchParams({});
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      phone: '',
      role: ROLES.includes(filterRole) ? filterRole : 'student',
      class_id: '',
      subject: '',
    });
    setModalMode('add');
  };

  const openEdit = (u) => {
    setEditingId(u.id);
    setForm({
      name: u.name || '',
      phone: u.phone || '',
      role: u.role || 'student',
      class_id: u.class_id || '',
      subject: u.subject || '',
    });
    setModalMode('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        class_id: form.role !== 'admin' ? form.class_id || null : null,
        subject: ['teacher', 'coordinator', 'supervisor'].includes(form.role) ? form.subject || null : null,
      };
      if (modalMode === 'add') {
        await api.post('/admin/users', payload);
        toast.success('User added! They can now register with OTP.');
      } else {
        await api.put(`/admin/users/${editingId}`, payload);
        toast.success('User updated!');
      }
      setModalMode(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name}?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success(`${name} removed`);
      fetchAll();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = filterRole ? u.role === filterRole : true;
    const matchSearch = search
      ? u.name.toLowerCase().includes(search.toLowerCase()) || u.phone.includes(search)
      : true;
    return matchRole && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const tabs = [
    { key: '', label: `All (${users.length})` },
    ...ROLES.map((r) => ({
      key: r,
      label: `${r.charAt(0).toUpperCase() + r.slice(1)}s (${users.filter((u) => u.role === r).length})`,
    })),
  ];

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Users size={24} color="#9E111B" />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Manage Users</h2>
        </div>
        <button onClick={openAdd} className="sp-btn-primary">
          <Plus size={16} />
          <span>Add User</span>
        </button>
      </div>

      {/* Role Filter Tabs + Search */}
      <div className="sp-card" style={{ marginBottom: 18, padding: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => selectRoleTab(t.key)}
              className={filterRole === t.key ? 'sp-btn-primary' : 'sp-btn-outline'}
              style={{ padding: '6px 13px', fontSize: 12.5 }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={16} color="#7B8494" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or phone number..."
            className="sp-input"
            style={{ paddingLeft: 36 }}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="sp-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div className="animate-spin h-8 w-8 border-4 border-[#9E111B] border-t-transparent rounded-full mx-auto" />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="sp-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>OTP Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((u) => {
                  const pill = rolePillStyle[u.role] || rolePillStyle.admin;
                  const otpVerified = Boolean(u.otp_verified);
                  return (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.name}</td>
                      <td style={{ color: '#646D7C' }}>{u.phone}</td>
                      <td>
                        <span className="pill-tag" style={{ background: pill.bg, color: pill.color, textTransform: 'capitalize' }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ color: '#646D7C' }}>
                        {u.role === 'admin'
                          ? '—'
                          : u.class_name
                            ? `${u.class_name} ${u.section || ''}`
                            : 'Unassigned'}
                      </td>
                      <td style={{ color: '#646D7C' }}>
                        {['teacher', 'coordinator', 'supervisor'].includes(u.role) ? u.subject || '—' : '—'}
                      </td>
                      <td>
                        <span
                          className="pill-tag"
                          style={{
                            background: otpVerified ? '#D1FAE5' : '#FEF3C7',
                            color: otpVerified ? '#047857' : '#B45309',
                          }}
                        >
                          {otpVerified ? 'OTP Verified' : 'Pending OTP'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {u.id !== currentUser?.id ? (
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              onClick={() => openEdit(u)}
                              className="sp-btn-outline"
                              style={{ padding: '5px 9px', fontSize: 12 }}
                              title="Edit user"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => handleDelete(u.id, u.name)}
                              className="sp-btn-outline"
                              style={{ padding: '5px 9px', fontSize: 12, color: '#DC2626', borderColor: '#FECACA' }}
                              title="Delete user"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 11.5, color: '#9CA3AF' }}>You (Current)</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: '#7B8494' }}>
                      No users found matching your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {!loading && filtered.length > PAGE_SIZE && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '12px 16px', borderTop: '1px solid #ECEEF3', background: '#F8FAFC' }}>
            <span style={{ fontSize: 12.5, color: '#64748B' }}>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} users
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="sp-btn-outline"
                style={{ padding: '5px 12px', fontSize: 12.5, opacity: currentPage <= 1 ? 0.5 : 1 }}
              >
                Previous
              </button>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: '#19202E' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="sp-btn-outline"
                style={{ padding: '5px 12px', fontSize: 12.5, opacity: currentPage >= totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {modalMode && (
        <div className="modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                {modalMode === 'add' ? 'Add New User' : 'Edit User'}
              </h3>
              <button onClick={() => setModalMode(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: 12 }}>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="sp-input"
              />
              <input
                required
                placeholder="10-digit Mobile Number (for OTP)"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                className="sp-input"
              />
              <select
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="sp-input"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
              {['student', 'teacher', 'coordinator', 'supervisor'].includes(form.role) && (
                <select
                  required
                  value={form.class_id}
                  onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                  className="sp-input"
                >
                  <option value="">Select Class (1st to 12th)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.section || ''}
                    </option>
                  ))}
                </select>
              )}
              {['teacher', 'coordinator', 'supervisor'].includes(form.role) && (
                <input
                  required
                  placeholder="Subject (e.g. Mathematics)"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="sp-input"
                />
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="button" onClick={() => setModalMode(null)} className="sp-btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="sp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Saving...' : modalMode === 'add' ? 'Add User' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
