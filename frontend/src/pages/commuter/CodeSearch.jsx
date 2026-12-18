// 10 – Search by Jeepney Code
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import { api, qs } from '../../api/client.js';

export default function CodeSearch() {
  const [q, setQ] = useState('');
  const [routes, setRoutes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/jeepney-routes${qs({ q })}`).then((d) => setRoutes(d.routes)).catch((e) => setError(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <main className="page">
      <TopBar title="Jeepney Codes" subtitle="Look up a jeepney code to see where it goes and every stop it makes." />
      <div className="stack">
        <input className="input search-wide" placeholder="Type a code, e.g. 17B or 13C" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Jeepney code" />
        {error && <div className="alert alert-error">{error}</div>}
        {routes?.length === 0 && (
          <div className="empty-state"><h3>Code not found</h3><p>Check the code on the jeepney signboard and try again.</p></div>
        )}
        <div className="card-grid">
        {routes?.map((r) => (
          <Link key={r.id} to={`/codes/${encodeURIComponent(r.code)}`} className="card card-link row">
            <CodeBadge code={r.code} type={r.vehicle_type} size="lg" />
            <div>
              <strong>{r.name}</strong>
              <div className="caption">{r.stop_count} stops · {r.vehicle_type}</div>
            </div>
          </Link>
        ))}
        </div>
      </div>
    </main>
  );
}
