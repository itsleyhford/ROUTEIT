// 03 – Log In (Account Management)
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.email, form.password, 'commuter');
      navigate(user.role === 'admin' ? '/admin' : location.state?.from?.pathname || '/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="logo-plate" aria-label="ROUTE IT home">ROUTE IT</Link>
      <h1>Welcome back</h1>
      <p className="muted">Log in to find your jeepney.</p>
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="field">
          <label htmlFor="email">Email or mobile number</label>
          <input id="email" className="input" type="text" inputMode="email" autoComplete="username" placeholder="juan@email.com or 0917 123 4567" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" className="input" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn btn-primary btn-block" disabled={busy || !form.email || !form.password}>
          {busy ? 'Logging in…' : 'Log In'}
        </button>
        <p className="caption" style={{ textAlign: 'center' }}>
          No account yet? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}
