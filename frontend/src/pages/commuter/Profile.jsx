// 14 – Profile + 15 – Edit Profile (Account Management), shared by commuter and admin
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api } from '../../api/client.js';
import PhoneInput, { toLocalDigits, isValidPhMobile } from '../../components/PhoneInput.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function ProfileForm() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user.firstName, lastName: user.lastName, mobile: toLocalDigits(user.mobile), email: user.email, currentPassword: '', newPassword: '',
  });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const isAdmin = user.role === 'admin';
    if (!(isAdmin && !form.mobile) && !isValidPhMobile(form.mobile)) {
      setMsg({ type: 'error', text: 'Enter a valid PH mobile number, e.g. 917 123 4567.' });
      return;
    }
    try {
      const body = { firstName: form.firstName, lastName: form.lastName, email: form.email, mobile: form.mobile ? `+63${form.mobile}` : '' };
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
      <div className="form-grid two">
        <div className="field"><label htmlFor="p-first">First name</label><input id="p-first" className="input" value={form.firstName} onChange={set('firstName')} /></div>
        <div className="field"><label htmlFor="p-last">Last name</label><input id="p-last" className="input" value={form.lastName} onChange={set('lastName')} /></div>
      </div>
      <div className="field"><label htmlFor="p-mobile">Mobile number</label><PhoneInput id="p-mobile" digits={form.mobile} onChange={(d) => setForm({ ...form, mobile: d })} /></div>
      <div className="field"><label htmlFor="p-email">Email</label><input id="p-email" className="input" type="email" value={form.email} onChange={set('email')} /></div>
      <h3 style={{ marginTop: 8 }}>Change password</h3>
      <div className="field"><label htmlFor="p-cur">Current password</label><PasswordInput id="p-cur" value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" /></div>
      <div className="field"><label htmlFor="p-new">New password (8+ characters, with a letter and a number)</label><PasswordInput id="p-new" value={form.newPassword} onChange={set('newPassword')} /></div>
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
