// 04 – Register (Account Management)
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setError('');
    setBusy(true);
    try {
      await register(form.fullName, form.email, form.password);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="logo-plate" aria-label="ROUTE IT home">ROUTE IT</Link>
      <h1>Welcome to Route IT</h1>
      <p className="muted">Sign up to find your jeepney.</p>
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="field"><label htmlFor="fullName">Full name</label><input id="fullName" className="input" value={form.fullName} onChange={set('fullName')} /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" value={form.email} onChange={set('email')} /></div>
        <div className="field"><label htmlFor="password">Password (8+ characters)</label><input id="password" className="input" type="password" value={form.password} onChange={set('password')} /></div>
        <div className="field"><label htmlFor="confirm">Confirm password</label><input id="confirm" className="input" type="password" value={form.confirm} onChange={set('confirm')} /></div>
        <button className="btn btn-primary btn-block" disabled={busy || !form.fullName || !form.email || !form.password}>
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="caption" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
