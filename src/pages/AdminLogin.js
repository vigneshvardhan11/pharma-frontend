import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { setAdmin } = useAuth();
  const [step,    setStep]    = useState(1);
  const [email,   setEmail]   = useState('');
  const [adminId, setAdminId] = useState(null);
  const [otp,     setOtp]     = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const otpRefs = useRef([]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const r = await authAPI.login(email);
      setAdminId(r.data.admin_id);
      setStep(2);
    } catch (e) {
      setError(e.response?.data?.detail || 'Email not recognised');
    } finally { setLoading(false); }
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) { setError('Please enter the complete 6-digit OTP.'); return; }
    setLoading(true); setError('');
    try {
      const r = await authAPI.verifyOtp(adminId, code);
      localStorage.setItem('adminToken', r.data.access_token);
      setAdmin({ admin_id: r.data.admin_id, email: r.data.email, full_name: r.data.full_name });
      navigate('/admin/dashboard');
    } catch (e) {
      setError(e.response?.data?.detail || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    try {
      await authAPI.resendOtp(adminId);
      setError('');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } catch { setError('Failed to resend OTP'); }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 24,
    }}>
      <div className="page-fade" style={{
        width: '100%', maxWidth: 420,
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 20,
        padding: '40px 36px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 18,
            boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
          }}>P</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#1e293b' }}>Admin Portal</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Authorized access only</div>
          </div>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: 8, padding: '10px 14px',
            marginBottom: 20, color: '#dc2626', fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>!</span> {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                Sign in
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
                Enter your registered email address to receive a one-time password
              </p>
            </div>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Email address</label>
              <input type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@company.com"
                required autoFocus />
            </div>
            <button type="submit" className="btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: 15, borderRadius: 10 }}
              disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP →'}
            </button>
            <div style={{
              marginTop: 20, padding: '12px 16px',
              background: '#eff6ff', border: '1px solid #bfdbfe',
              borderRadius: 8, fontSize: 12,
              color: '#64748b', lineHeight: 1.6,
            }}>
              Only pre-approved admin emails can access this portal. Contact your system administrator if you need access.
            </div>
          </form>
        ) : (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                Enter OTP
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
                A 6-digit code was sent to{' '}
                <span style={{ color: '#2563eb', fontWeight: 600 }}>{email}</span>.
                Valid for 5 minutes.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
              {otp.map((d, i) => (
                <input key={i} ref={el => otpRefs.current[i] = el}
                  type="text" inputMode="numeric" maxLength={1} value={d}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKey(i, e)}
                  style={{
                    width: 50, height: 56, textAlign: 'center',
                    fontSize: 24, fontWeight: 700,
                    border: `2px solid ${d ? '#2563eb' : '#e2e8f0'}`,
                    borderRadius: 10,
                    background: d ? '#eff6ff' : '#fff',
                    color: '#1e293b', outline: 'none',
                    transition: 'all 0.15s',
                    fontFamily: 'var(--mono)',
                  }}
                />
              ))}
            </div>
            <button className="btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: 15, borderRadius: 10, marginBottom: 12 }}
              onClick={handleVerify} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#64748b', cursor: 'pointer' }}
                onClick={() => { setStep(1); setOtp(['','','','','','']); setError(''); }}>
                ← Use different email
              </span>
              <span style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 500 }}
                onClick={handleResend}>
                Resend OTP
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}