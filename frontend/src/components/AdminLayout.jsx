import { NavLink, Outlet } from 'react-router-dom';

// Desktop-first admin frame with a side navigation.
const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/routes', label: 'Routes' },
  { to: '/admin/boarding-points', label: 'Boarding Points' },
  { to: '/admin/landmarks', label: 'Landmarks & Aliases' },
  { to: '/admin/reports', label: 'Route Reports' },
  { to: '/admin/ratings', label: 'Route Ratings' },
  { to: '/admin/users', label: 'User Accounts' },
  { to: '/admin/activity-logs', label: 'Activity Logs' },
  { to: '/admin/profile', label: 'My Profile' },
];

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <nav className="side-nav" aria-label="Admin">
        <div className="brand">ROUTE <span>IT</span></div>
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>{l.label}</NavLink>
        ))}
      </nav>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
