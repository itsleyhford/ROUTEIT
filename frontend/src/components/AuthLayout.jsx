import { useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Jeepney from './landing/Jeepney.jsx';
import MapBackground from './MapBackground.jsx';
import '../styles/landing.css';

// Shared layout for Log In, Register and Admin Log In: brand panel on the left and the form
// on the right, both over a city map with moving jeepneys. Stacks on small screens.
// The layout stays on screen when you switch pages, so only the form slides and fades
// (Register comes in from the right, Log In from the left).
const PANELS = {
  '/login': {
    title: 'Find your jeepney in Cebu City.',
    points: ['Search any trip from a starting point to a destination', 'See which jeepney code to ride and where to transfer', 'Follow step-by-step directions on the map', 'Save the routes you take every day'],
  },
  '/register': {
    title: "Join ROUTE IT. It's free.",
    points: ['Sign up in two quick steps', 'No more asking which jeepney to ride', 'Your saved routes follow your account', 'Your details are protected under RA 10173'],
  },
  '/change-password': {
    title: 'Keep your account safe.',
    points: ['Your account was reset by an administrator', 'Use the temporary password one last time', 'Then choose a password only you know', 'You will go straight back to ROUTE IT'],
  },
  '/admin/login': {
    title: 'ROUTE IT Administrator',
    points: ['Keep jeepney routes and stops up to date', 'Pin boarding points on the map', 'Manage commuter accounts', 'Review the activity log'],
  },
};
const ORDER = ['/login', '/register', '/admin/login'];

export default function AuthLayout() {
  const { pathname } = useLocation();
  const panel = PANELS[pathname] || PANELS['/login'];
  const prev = useRef(pathname);
  const direction = ORDER.indexOf(pathname) >= ORDER.indexOf(prev.current) ? 'from-right' : 'from-left';
  if (prev.current !== pathname) prev.current = pathname;

  return (
    <div className="auth-split">
      <aside className="auth-brand">
        <MapBackground tone="red" />
        <Link to="/" className="logo-plate" aria-label="ROUTE IT home">ROUTE IT</Link>
        <div className="auth-brand-copy auth-anim fade" key={pathname}>
          <h2>{panel.title}</h2>
          <ul>
            {panel.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
        <div className="auth-jeep"><Jeepney code="17B" /></div>
        <div className="auth-road" />
      </aside>
      <main className="auth-panel">
        <MapBackground tone="light" />
        <div className="auth-page">
          <div key={pathname} className={`auth-anim ${direction}`}>
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
