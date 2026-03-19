import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const navigate      = useNavigate();
  const { saveToken } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }
    setLoading(true);
    try {
      const response = await login(username, password);
      saveToken(response.data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Invalid username or password');
      } else if (!err.response) {
        setError('Cannot reach the server. Is Spring Boot running on port 8001?');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.orb1} />
      <div style={s.orb2} />
      <div style={s.card}>
        <div style={s.logoWrap}>
          <div style={s.logoBox}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1.5" fill="#f59e0b"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#f59e0b" opacity="0.3"/>
            </svg>
          </div>
          <div>
            <h1 style={s.appName}>MDM Portal</h1>
            <p style={s.appSub}>Master Data Management</p>
          </div>
        </div>
        <div style={s.divider} />
        <h2 style={s.heading}>Welcome back</h2>
        <p style={s.subheading}>Sign in to your workspace</p>
        {error && (
          <div style={s.errorBox}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
              <circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2"/>
              <line x1="12" y1="8" x2="12" y2="12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="16" r="1" fill="#ef4444"/>
            </svg>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.fieldWrap}>
            <label style={s.label}>Username</label>
            <input
              style={s.input}
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
              autoFocus
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = '#1e2d45'}
            />
          </div>
          <div style={s.fieldWrap}>
            <label style={s.label}>Password</label>
            <input
              style={s.input}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = '#1e2d45'}
            />
          </div>
          <button
            type="submit"
            style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
            onMouseEnter={e => { if (!loading) e.target.style.background = '#fbbf24'; }}
            onMouseLeave={e => { e.target.style.background = '#f59e0b'; }}
          >
            {loading ? <span style={s.spinner} /> : 'Sign in →'}
          </button>
        </form>
        <p style={s.hint}>Default credentials: admin / admin123</p>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', zIndex: 1 },
  orb1: { position: 'fixed', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.07) 0%, transparent 70%)', top: '-100px', left: '-100px', pointerEvents: 'none' },
  orb2: { position: 'fixed', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)', bottom: '-80px', right: '-80px', pointerEvents: 'none' },
  card: { position: 'relative', zIndex: 2, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '40px 40px 32px', width: '100%', maxWidth: '420px', boxShadow: 'var(--shadow-lg)', animation: 'fadeUp 0.4s ease' },
  logoWrap: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' },
  logoBox: { width: '44px', height: '44px', background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  appName: { fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em' },
  appSub: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px', letterSpacing: '0.04em', textTransform: 'uppercase' },
  divider: { height: '1px', background: 'var(--border)', marginBottom: '28px' },
  heading: { fontSize: '22px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '6px' },
  subheading: { fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' },
  errorBox: { display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: '13px', color: '#f87171', marginBottom: '20px', animation: 'slideDown 0.2s ease' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  fieldWrap: { display: 'flex', flexDirection: 'column', gap: '7px' },
  label: { fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', letterSpacing: '0.03em', textTransform: 'uppercase' },
  input: { background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '11px 14px', fontSize: '14px', color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.15s', fontFamily: 'var(--font-body)', width: '100%' },
  btn: { marginTop: '8px', padding: '12px', background: '#f59e0b', color: '#0c0a00', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'background 0.15s', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', letterSpacing: '0.01em' },
  spinner: { width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.2)', borderTop: '2px solid #0c0a00', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' },
  hint: { textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', marginTop: '20px', letterSpacing: '0.02em' },
};

export default LoginPage;