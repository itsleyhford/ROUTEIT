import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import NotificationBell from './NotificationBell.jsx';

// Top navigation bar shown on every commuter page of the website.
const LINKS = [
  { to: '/home', label: 'Home', end: true },
  { to: '/codes', label: 'Jeepney Codes' },
  { to: '/saved', label: 'Saved Routes' },
  { to: '/reports', label: 'My Reports' },
  { to: '/profile', label: 'Profile' },
];

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();

  async function doLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/home" className="logo-plate small" aria-label="ROUTE IT home">ROUTE IT</Link>
        <nav className="site-nav" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>{l.label}</NavLink>
          ))}
        </nav>
        <span className="spacer" />
        <NotificationBell />
        <span className="site-user">
          <span className="avatar sm" aria-hidden="true">{initials}</span>
          <span className="site-user-name">{user?.fullName}</span>
        </span>
        <button type="button" className="btn btn-sm site-logout" onClick={() => setConfirmLogout(true)}>Log out</button>
      </div>
      {confirmLogout && (
        <ConfirmModal title="Log out?" message="You will need to log in again to search routes." confirmLabel="Log Out" onConfirm={doLogout} onCancel={() => setConfirmLogout(false)} />
      )}
    </header>
  );
}
