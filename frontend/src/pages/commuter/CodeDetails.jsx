// 11 – Jeepney Code Details: route path and stops for one code
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import RouteMap from '../../components/RouteMap.jsx';
import ReportModal from '../../components/ReportModal.jsx';
import Toast from '../../components/Toast.jsx';
import RatingPanel from '../../components/RatingPanel.jsx';
import { api } from '../../api/client.js';

export default function CodeDetails() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get(`/jeepney-routes/${encodeURIComponent(code)}`).then(setData).catch((e) => setError(e.message));
  }, [code]);

  return (
    <main className="page">
      <TopBar
        title={data ? data.route.name : `Jeepney ${code}`}
        back
        subtitle={data ? `${data.route.vehicle_type} jeepney · ${data.stops.length} stops${data.route.path_description ? ` · via ${data.route.path_description}` : ''}` : null}
        right={data ? (
          <div className="row">
            <button type="button" className="btn btn-ghost" onClick={() => setReporting(true)}>⚑ Report a problem</button>
            <CodeBadge code={data.route.code} type={data.route.vehicle_type} size="lg" />
          </div>
        ) : null}
      />
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <div className="empty-state">Loading…</div>}
      {data && (
        <div className="split-view wide-map">
          <div className="sticky-panel"><RouteMap stops={data.stops} tall /></div>
          <div className="stack">
          <RatingPanel routeId={data.route.id} code={data.route.code} />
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
          </div>
        </div>
      )}
      {reporting && data && (
        <ReportModal
          routes={[{ id: data.route.id, code: data.route.code }]}
          summary={`${data.route.code}: ${data.route.name}`}
          onClose={() => setReporting(false)}
          onSent={(m) => { setReporting(false); setToast(m); }}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </main>
  );
}
