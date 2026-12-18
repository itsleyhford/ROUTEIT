// 14 – Profile + 15 – Edit Profile (Account Management), shared by commuter and admin
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

export function ProfileForm() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ fullName: user.fullName, email: user.email, currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      const body = { fullName: form.fullName, email: form.email };
      if (form.newPassword) Object.assign(body, { currentPassword: form.currentPassword, newPassword: form.newPassword });
      const d = await api.put('/profile', body);
      setUser(d.user);
      setForm({ ...form, currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Profile updated.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      {user.mustChangePassword && <div className="alert alert-info">Your account was reset. Please set a new password.</div>}
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <div className="field"><label htmlFor="p-name">Full name</label><input id="p-name" className="input" value={form.fullName} onChange={set('fullName')} /></div>
      <div className="field"><label htmlFor="p-email">Email</label><input id="p-email" className="input" type="email" value={form.email} onChange={set('email')} /></div>
      <h3 style={{ marginTop: 8 }}>Change password</h3>
      <div className="field"><label htmlFor="p-cur">Current password</label><input id="p-cur" className="input" type="password" value={form.currentPassword} onChange={set('currentPassword')} /></div>
      <div className="field"><label htmlFor="p-new">New password (8+ characters)</label><input id="p-new" className="input" type="password" value={form.newPassword} onChange={set('newPassword')} /></div>
      <button className="btn btn-primary">Save changes</button>
    </form>
  );
}

export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => { api.get('/profile').then((d) => setSavedCount(d.savedCount)).catch(() => {}); }, []);

  async function doLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <TopBar title="Profile" />
      <main className="page stack">
        {savedCount !== null && <p className="muted" style={{ margin: 0 }}>{savedCount} saved route(s)</p>}
        <ProfileForm />
        <button type="button" className="btn btn-secondary btn-block" onClick={() => setConfirmLogout(true)}>Log Out</button>
      </main>
      {confirmLogout && (
        <ConfirmModal title="Log out?" message="You will need to log in again to search routes." confirmLabel="Log Out" onConfirm={doLogout} onCancel={() => setConfirmLogout(false)} />
      )}
    </>
  );
}
