// 05 – Home: the commuter dashboard
//   greeting + origin/destination search, quick actions, saved routes,
//   recent searches and common jeepney codes.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PlaceInput from '../../components/PlaceInput.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import NearbyStops from '../../components/NearbyStops.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../api/client.js';
import { getRecentSearches, clearRecentSearches } from '../../utils/recentSearches.js';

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
    <main className="page home">
      <section className="home-hero">
        <p className="home-hi">Hi, {user?.firstName}!</p>
        <h1>Asa ta padulong?</h1>
        <p className="home-lead">Find your next jeepney ride in Cebu City.</p>
        <form className="search-bar" onSubmit={submit}>
          <PlaceInput label="Starting point" value={origin} onChange={setOrigin} placeholder="e.g. USC TC, Colon, IT Park" />
          <button type="button" className="swap-btn" onClick={() => { setOrigin(destination); setDestination(origin); }} aria-label="Swap starting point and destination" title="Swap">⇄</button>
          <PlaceInput label="Destination" value={destination} onChange={setDestination} placeholder="e.g. Ayala, SM, Carbon" />
          <button className="btn btn-primary" disabled={!origin.trim() || !destination.trim()}>Find routes</button>
        </form>
        <div className="home-recent">
          <NearbyStops onStart={(p) => setOrigin(p.name)} />
        {recent.length > 0 && (
          <>
            <span className="caption">Recent:</span>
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
            <button type="button" className="link-btn caption" onClick={() => { clearRecentSearches(); setRecent([]); }}>Clear</button>
          </>
        )}
        </div>
      </section>

      <div className="home-grid">
        <section>
          <div className="section-head"><h3>Your saved routes{saved?.length ? ` (${saved.length})` : ''}</h3>{saved?.length > 4 && <Link to="/saved" className="caption">See all</Link>}</div>
          {saved?.length === 0 && (
            <div className="card caption">No saved routes yet. Search a trip and click <strong>Save this route</strong>.</div>
          )}
          <div className="card-grid">
            {saved?.slice(0, 4).map((s) => (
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

        <aside>
          {codes.length > 0 && (
            <section className="card">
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
        </aside>
      </div>
    </main>
  );
}
