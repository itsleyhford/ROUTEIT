// 05 – Home: the commuter dashboard
//   greeting + origin/destination search, quick actions, saved routes,
//   recent searches and common jeepney codes.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PlaceInput from '../../components/PlaceInput.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../api/client.js';
import { getRecentSearches, clearRecentSearches } from '../../utils/recentSearches.js';

function initials(user) {
  return `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [saved, setSaved] = useState(null);
  const [codes, setCodes] = useState([]);
  const [recent, setRecent] = useState(getRecentSearches());

  useEffect(() => {
    api.get('/saved-routes').then((d) => setSaved(d.savedRoutes)).catch(() => setSaved([]));
    api.get('/jeepney-routes').then((d) => setCodes(d.routes.slice(0, 6))).catch(() => {});
  }, []);

  function submit(e) {
    e.preventDefault();
    navigate(`/results?${new URLSearchParams({ origin, destination })}`);
  }

  const openSaved = (s) => navigate('/route', { state: { option: s.option, origin: s.origin, destination: s.destination, savedId: s.id } });

  return (
    <>
      <header className="home-header">
        <span className="logo-plate small">ROUTE IT</span>
        <span className="spacer" />
        <Link to="/profile" className="avatar" aria-label="Profile">{initials(user)}</Link>
      </header>

      <main className="page stack home">
        <div>
          <p className="caption" style={{ margin: 0 }}>Hi, {user?.firstName}!</p>
          <h1 style={{ marginBottom: 2 }}>Asa ta padulong?</h1>
          <p className="muted" style={{ margin: 0 }}>Find your next jeepney ride in Cebu City.</p>
        </div>

        <form className="card stack" onSubmit={submit}>
          <PlaceInput label="Starting point" value={origin} onChange={setOrigin} placeholder="e.g. USC TC, Colon, IT Park" />
          <button type="button" className="btn btn-ghost btn-sm swap-btn" onClick={() => { setOrigin(destination); setDestination(origin); }} aria-label="Swap starting point and destination">⇅ Swap</button>
          <PlaceInput label="Destination" value={destination} onChange={setDestination} placeholder="e.g. Ayala, SM, Carbon" />
          <button className="btn btn-primary btn-block" disabled={!origin.trim() || !destination.trim()}>Find routes</button>
        </form>

        {recent.length > 0 && (
          <section>
            <div className="section-head"><h3>Recent searches</h3><button type="button" className="link-btn caption" onClick={() => { clearRecentSearches(); setRecent([]); }}>Clear</button></div>
            <div className="chips">
              {recent.map((r) => (
                <button
                  type="button"
                  key={`${r.originId}-${r.destinationId}`}
                  className="chip"
                  onClick={() => navigate(`/results?${new URLSearchParams({ originId: r.originId, destinationId: r.destinationId })}`)}
                >
                  {r.originName} → {r.destinationName}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="quick-tiles">
          <Link to="/codes" className="quick-tile"><CodeBadge code="04L" size="md" /><span>Search by code</span></Link>
          <Link to="/saved" className="quick-tile"><span className="tile-count">{saved ? saved.length : '–'}</span><span>Saved routes</span></Link>
        </div>

        <section>
          <div className="section-head"><h3>Your saved routes</h3><Link to="/saved" className="caption">See all</Link></div>
          {saved?.length === 0 && (
            <div className="card caption">No saved routes yet. Search a trip and tap <strong>Save this route</strong>.</div>
          )}
          <div className="stack">
            {saved?.slice(0, 2).map((s) => (
              <button type="button" key={s.id} className="card saved-mini" onClick={() => openSaved(s)}>
                <span className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                  {s.option.legs.map((l, i) => (
                    <span key={i} className="row" style={{ gap: 6 }}>{i > 0 && '→'}<CodeBadge code={l.code} type={l.vehicleType} size="md" /></span>
                  ))}
                </span>
                <strong>{s.origin.name} → {s.destination.name}</strong>
                <span className="caption">Board at {s.option.legs[0].board.name}</span>
              </button>
            ))}
          </div>
        </section>

        {codes.length > 0 && (
          <section>
            <div className="section-head"><h3>Common codes</h3><Link to="/codes" className="caption">All codes</Link></div>
            <div className="code-grid">
              {codes.map((r) => (
                <Link key={r.id} to={`/codes/${encodeURIComponent(r.code)}`} className="code-tile">
                  <CodeBadge code={r.code} type={r.vehicle_type} size="md" />
                  <span>{r.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
