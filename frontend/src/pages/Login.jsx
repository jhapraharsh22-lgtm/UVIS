import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Phone, KeyRound, GraduationCap, RefreshCw, Send, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [tgConfig, setTgConfig] = useState({ configured: false, botUsername: '' });
  const [needsLink, setNeedsLink] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/telegram-config')
      .then((res) => {
        setTgConfig({
          configured: Boolean(res.data?.configured),
          botUsername: res.data?.botUsername || '',
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const sendOtpRequest = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/send-otp', { phone });
      setNeedsLink(false);
      if (res.data?.devOtp) {
        setDevOtp(res.data.devOtp);
        toast.success(`Dev Mode OTP: ${res.data.devOtp}`);
      } else {
        setDevOtp('');
        toast.success('OTP sent! Check your Telegram.');
      }
      setStep('otp');
      setResendTimer(30);
    } catch (err) {
      const data = err.response?.data;
      if (data?.needsTelegramLink) {
        setNeedsLink(true);
        if (data.botUsername) {
          setTgConfig((prev) => ({ ...prev, botUsername: data.botUsername }));
        }
        toast('Connect your Telegram once to receive OTPs.', { icon: '📱' });
      } else {
        toast.error(data?.message || 'Failed to send OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    await sendOtpRequest();
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { phone, otp });
      login(res.data.token, res.data.user);
      toast.success(`Welcome, ${res.data.user.name}!`);
      const role = res.data.user.role;
      navigate(role === 'student' ? '/student' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  const botLink = tgConfig.botUsername ? `https://t.me/${tgConfig.botUsername}?start=link` : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F4168] via-[#134D7A] to-[#092944] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-8">
          <img
            src="/school-logo.jpg"
            alt="United Valley International School Logo"
            className="h-20 w-20 object-contain rounded-xl mb-3 bg-white p-1 border border-gray-100 shadow-sm"
          />
          <h1 className="text-xl font-bold text-gray-900 text-center">United Valley International School</h1>
          <p className="text-gray-500 text-sm mt-1 text-center">
            {step === 'phone'
              ? 'OTP Registration & Login — Enter your mobile number'
              : `OTP sent to +91 ${phone}`}
          </p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOTP} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setNeedsLink(false);
                  }}
                  placeholder="98765 43210"
                  className="input-field pl-14"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {needsLink && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#0F4168]">
                  One-time Telegram Link Required
                </div>
                <ol className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
                  <li>Open our School Telegram Bot below and tap <strong>Start</strong>.</li>
                  <li>Tap <strong>Share My Mobile Number</strong> in Telegram.</li>
                  <li>Return here and click <strong>Send OTP</strong> again.</li>
                </ol>
                {botLink && (
                  <a
                    href={botLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white font-semibold text-sm py-2.5 px-4 rounded-lg transition-colors"
                  >
                    <Send className="h-4 w-4" />
                    Open @{tgConfig.botUsername} in Telegram
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary bg-[#0F4168] hover:bg-[#145385] w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <Phone className="h-4 w-4" />
                  {needsLink ? "I've Connected — Send OTP" : 'Send OTP'}
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter 6-Digit OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="● ● ● ● ● ●"
                className="input-field text-center text-2xl tracking-[1rem] font-mono"
                maxLength={6}
                autoFocus
                required
              />
              <p className="text-xs text-gray-400 mt-2 text-center">OTP valid for 5 minutes</p>
              {devOtp && (
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center text-xs text-amber-800">
                  Dev Mode OTP: <span className="font-mono font-bold">{devOtp}</span>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary bg-[#0F4168] hover:bg-[#145385] w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Verify &amp; Continue
                </>
              )}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setDevOtp('');
                }}
                className="text-[#0F4168] hover:underline"
              >
                ← Change number
              </button>
              <button
                type="button"
                disabled={resendTimer > 0 || loading}
                onClick={sendOtpRequest}
                className="inline-flex items-center gap-1 text-[#0F4168] hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-xs text-gray-400 mt-6">
          Your mobile number must be added by your school admin before OTP registration.
        </p>
      </div>
    </div>
  );
}
