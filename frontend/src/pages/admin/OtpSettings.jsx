import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Send, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import api from '../../api/axios';

export default function OtpSettings() {
  const [configured, setConfigured] = useState(false);
  const [form, setForm] = useState({ botToken: '', botUsername: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadConfig = () => {
    setLoading(true);
    api.get('/admin/otp-config')
      .then((res) => {
        setConfigured(Boolean(res.data.configured));
        setForm((prev) => ({
          ...prev,
          botUsername: res.data.botUsername || '',
        }));
      })
      .catch(() => toast.error('Failed to load Telegram OTP settings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/otp-config', form);
      toast.success('Telegram OTP Bot saved! Instant OTPs are now active.');
      setForm((prev) => ({ ...prev, botToken: '' }));
      loadConfig();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save Telegram settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 24, color: '#64748B' }}>Loading Telegram OTP settings...</div>;
  }

  return (
    <div style={{ maxWidth: 660 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <Send size={22} color="#0F4168" />
        <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Telegram Bot OTP Setup (Free &amp; Instant)</h3>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 14px',
          borderRadius: 12,
          marginBottom: 18,
          background: configured ? '#DCFCE7' : '#FEF3C7',
          color: configured ? '#15803D' : '#92400E',
          fontSize: 13.5,
          fontWeight: 600,
        }}
      >
        {configured ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <span>
          {configured
            ? `Telegram OTP Bot (@${form.botUsername || 'connected'}) is ACTIVE — instant ₹0 OTPs to mobile phones!`
            : 'Add your Telegram Bot Token from @BotFather below to enable free 1-second OTP delivery.'}
        </span>
      </div>

      <form onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
            Telegram Bot Token (from @BotFather)
          </label>
          <input
            required
            type="password"
            placeholder={configured ? 'Enter new token to update' : '123456789:ABCdefGHI...'}
            value={form.botToken}
            onChange={(e) => setForm({ ...form, botToken: e.target.value })}
            className="admin-input"
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
            Bot Username (without @)
          </label>
          <input
            placeholder="e.g. UnitedValleySchoolOtpBot"
            value={form.botUsername}
            onChange={(e) => setForm({ ...form, botUsername: e.target.value.replace(/^@/, '') })}
            className="admin-input"
          />
        </div>

        <button type="submit" disabled={saving} className="admin-btn-navy" style={{ width: 'fit-content' }}>
          <Save size={15} />
          <span>{saving ? 'Saving...' : 'Save Telegram Bot'}</span>
        </button>
      </form>
    </div>
  );
}
