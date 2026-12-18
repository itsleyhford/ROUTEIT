// Landing page: what ROUTE IT is, its features, and the way in (Log In / Register).
import { Link } from 'react-router-dom';
import JeepneyScene from '../components/landing/JeepneyScene.jsx';
import CodeBadge from '../components/CodeBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/landing.css';

const FEATURES = [
  {
    icon: '📍',
    title: 'Search by place',
    text: 'Type where you are and where you’re going. ROUTE IT tells you which jeepney to ride and where to board.',
    demo: (
      <div className="mini-search">
        <div className="mini-field">📍 Colon St.</div>
        <div className="mini-field">📍 IT Park</div>
        <CodeBadge code="17B" size="md" />
      </div>
    ),
  },
  {
    icon: '#',
    title: 'Search by jeepney code',
    text: 'Saw a code on a jeep? Look it up to see its route and every stop along the way.',
    demo: (
      <div className="mini-stops">
        <CodeBadge code="04L" size="md" />
        <ol><li>JY Square</li><li>IT Park</li><li>Ayala Center Cebu</li><li>SM City Cebu</li></ol>
      </div>
    ),
  },
  {
    icon: '🧭',
    title: 'Step-by-step guidance',
    text: 'Know where to wait, where to transfer, and where to get off, shown on a map. Fewer transfers come first.',
    demo: (
      <div className="mini-steps">
        <span><b>1</b> Wait at USC TC main gate</span>
        <span><b>2</b> Ride <CodeBadge code="62B" type="modern" size="md" /></span>
        <span><b>3</b> Get off at Carbon Market</span>
      </div>
    ),
  },
  {
    icon: '★',
    title: 'Saved routes',
    text: 'Save the trips you take every day, like home to school, and open them again in one tap.',
    demo: (
      <div className="mini-saved">
        <div><CodeBadge code="13C" size="md" /> <span>→</span> <CodeBadge code="17B" size="md" /></div>
        <small>Talamban → Carbon</small>
      </div>
    ),
  },
];

const STEPS = [
  { n: '1', title: 'Create an account', text: 'Register with your name and email. It takes less than a minute.' },
  { n: '2', title: 'Enter your trip', text: 'Type a place or a landmark you know, like “Ayala”, “Fuente” or “USC TC”.' },
  { n: '3', title: 'Ride with confidence', text: 'Follow the jeepney codes, transfer points and drop-off point for your trip.' },
];

const CODES = [
  ['01K', 'traditional', 'Urgello – SM'], ['04L', 'traditional', 'Lahug – SM'], ['12L', 'traditional', 'Labangon – Ayala'],
  ['13C', 'traditional', 'Talamban – Colon'], ['17B', 'traditional', 'Apas – Carbon'], ['62B', 'modern', 'Pit-os – Carbon'],
];

export default function Landing() {
  const { user } = useAuth();
  const appLink = user?.role === 'admin' ? '/admin' : '/home';

  return (
    <div className="landing">
      <header className="l-nav">
        <a href="#top" className="logo-plate">ROUTE IT</a>
        <nav className="l-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#codes">Routes</a>
        </nav>
        <div className="l-actions">
          {user ? (
            <Link to={appLink} className="btn btn-primary">Open app</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost l-login">Log In</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="eyebrow">Jeepney routes for Cebu City</span>
          <h1>Asa ta padulong?</h1>
          <p className="hero-sub">
            Find the right jeepney code, where to board, where to transfer, and where to get off. No more guessing at the roadside.
          </p>
          <div className="hero-cta">
            <Link to={user ? appLink : '/register'} className="btn btn-yellow">{user ? 'Find a route' : 'Get started, it’s free'}</Link>
            {!user && <Link to="/login" className="btn btn-outline-light">I have an account</Link>}
          </div>
        </div>
        <JeepneyScene />
      </section>

      <section className="fact-strip">
        <p>
          <strong>40 jeepney routes</strong> are being rationalized under Cebu City’s LPTRP 2024–2028.
          ROUTE IT keeps commuters up to date as routes change.
        </p>
      </section>

      <section className="l-section" id="features">
        <h2>Everything you need to ride the right jeep</h2>
        <p className="l-lead">Built for students, workers, and anyone new to Cebu City’s jeepney network.</p>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature-card" key={f.title}>
              <div className="feature-demo">{f.demo}</div>
              <h3><span className="f-icon" aria-hidden="true">{f.icon}</span> {f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="l-section alt" id="how">
        <h2>How it works</h2>
        <div className="steps-grid">
          {STEPS.map((s) => (
            <div className="step-card" key={s.n}>
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="l-section" id="codes">
        <h2>Look for the code on the signboard</h2>
        <p className="l-lead">Route cards show the jeepney code first in big type, because that’s what you look for on the street.</p>
        <div className="marquee">
          <div className="marquee-track">
            {[...CODES, ...CODES].map(([code, type, name], i) => (
              <div className="marquee-item" key={i}>
                <CodeBadge code={code} type={type} size="lg" />
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="caption l-legend">
          <CodeBadge code="17B" size="md" /> Traditional jeepney &nbsp;&nbsp; <CodeBadge code="62B" type="modern" size="md" /> Modern jeepney
        </p>
      </section>

      <section className="l-section admin-band">
        <div>
          <h2>Route data kept current by administrators</h2>
          <p>Admins add and update jeepney routes, boarding points and landmark names, manage accounts, and review activity logs, so commuters always get accurate directions.</p>
        </div>
        <Link to="/admin/login" className="btn btn-outline-light">Administrator log in</Link>
      </section>

      <section className="final-cta">
        <h2>Ready for your next ride?</h2>
        <Link to={user ? appLink : '/register'} className="btn btn-primary">{user ? 'Open ROUTE IT' : 'Create your free account'}</Link>
      </section>

      <footer className="l-footer">
        <span className="logo-plate small">ROUTE IT</span>
        <span>A Web-Based Jeepney Route Identification and Navigation System · BSIT, University of Cebu Banilad</span>
      </footer>
    </div>
  );
}
