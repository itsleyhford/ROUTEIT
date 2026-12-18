import { NavLink } from 'react-router-dom';

// One bottom navigation used on every commuter screen. Tabs always link the same way.
const TABS = [
  { to: '/home', label: 'Home', icon: '⌂', end: true },
  { to: '/codes', label: 'Codes', icon: '#' },
  { to: '/saved', label: 'Saved', icon: '★' },
  { to: '/profile', label: 'Profile', icon: '☺' },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'active' : '')}>
          <span className="nav-icon" aria-hidden="true">{t.icon}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
