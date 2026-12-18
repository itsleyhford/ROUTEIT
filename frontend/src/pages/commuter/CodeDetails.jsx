// 11 – Jeepney Code Details: route path and stops for one code
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import RouteMap from '../../components/RouteMap.jsx';
import { api } from '../../api/client.js';

export default function CodeDetails() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/jeepney-routes/${encodeURIComponent(code)}`).then(setData).catch((e) => setError(e.message));
  }, [code]);

  return (
    <>
      <TopBar title={`Jeepney ${code}`} back />
      <main className="page stack">
        {error && <div className="alert alert-error">{error}</div>}
        {!data && !error && <div className="empty-state">Loading…</div>}
        {data && (
          <>
            <div className="row">
              <CodeBadge code={data.route.code} type={data.route.vehicle_type} size="lg" />
              <div><h3 style={{ margin: 0 }}>{data.route.name}</h3><span className="caption">{data.route.vehicle_type} jeepney</span></div>
            </div>
            {data.route.path_description && <p className="caption">Via {data.route.path_description}</p>}
            <RouteMap stops={data.stops} />
            <section className="card">
              <h3>Stops</h3>
              <ol className="steps">
                {data.stops.map((s) => (
                  <li key={s.id} className={s.is_transfer_point ? 'transfer' : ''}>
                    <strong>{s.name}</strong>
                    {s.landmark_hint && <div className="caption">{s.landmark_hint}</div>}
                    {Boolean(s.is_transfer_point) && <div className="caption">Transfer point</div>}
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </main>
    </>
  );
}
