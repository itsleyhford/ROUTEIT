// Set a new password: shown right after logging in with a temporary password from an admin reset.
// The user can't open any other page (and the API refuses other requests) until this is done.
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const RULES = [
  [(p) => p.length >= 8, 'At least 8 characters'],
  [(p) => /[A-Za-z]/.test(p), 'A letter'],
  [(p) => /\d/.test(p), 'A number'],
];

export default function ChangePassword() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  const home = user.role === 'admin' ? '/admin' : '/home';
  if (!user.mustChangePassword) return <Navigate to={home} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const rulesOk = RULES.every(([ok]) => ok(form.next));

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.next !== form.confirm) { setError('The new passwords do not match.'); return; }
    if (form.next === form.current) { setError('Choose a password different from the temporary one.'); return; }
    setBusy(true);
    try {
      const d = await api.put('/profile', { currentPassword: form.current, newPassword: form.next });
      setUser(d.user);
      navigate(home, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    await logout();
    navigate(user.role === 'admin' ? '/admin/login' : '/login', { replace: true });
  }

  return (
    <>
      <h1>Set a new password</h1>
      <p className="muted">Hi {user.firstName}! An administrator reset your account. Enter the temporary password they gave you, then choose your own.</p>
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="field"><label htmlFor="cp-cur">Temporary password</label><PasswordInput id="cp-cur" value={form.current} onChange={set('current')} autoComplete="current-password" /></div>
        <div className="field"><label htmlFor="cp-new">New password</label><PasswordInput id="cp-new" value={form.next} onChange={set('next')} /></div>
        <ul className="pw-rules">
          {RULES.map(([ok, label]) => <li key={label} className={ok(form.next) ? 'ok' : ''}>{ok(form.next) ? '✓' : '•'} {label}</li>)}
        </ul>
        <div className="field"><label htmlFor="cp-confirm">Confirm new password</label><PasswordInput id="cp-confirm" value={form.confirm} onChange={set('confirm')} /></div>
        <button className="btn btn-primary btn-block" disabled={busy || !form.current || !rulesOk || !form.confirm}>{busy ? 'Saving…' : 'Save new password'}</button>
        <p className="caption" style={{ textAlign: 'center' }}>Not you? <button type="button" className="link-btn" onClick={cancel}>Log out</button></p>
      </form>
    </>
  );
}
