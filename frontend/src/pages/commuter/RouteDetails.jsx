// 08 – Route Details: step-by-step guidance + 09 map (Navigation Guidance Management)
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import RouteMap from '../../components/RouteMap.jsx';
import Toast from '../../components/Toast.jsx';
import { api } from '../../api/client.js';

export default function RouteDetails() {
  const { state } = useLocation();
  const [toast, setToast] = useState('');
  const [saved, setSaved] = useState(Boolean(state?.savedId));
  const [error, setError] = useState('');

  if (!state?.option) return <Navigate to="/home" replace />;
  const { option, origin, destination } = state;

  async function save() {
    setError('');
    try {
      await api.post('/saved-routes', { originId: origin.id, destinationId: destination.id, option });
      setSaved(true);
      setToast('Route saved');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <TopBar title="Route Details" back />
      <main className="page stack">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          {option.legs.map((leg, i) => (
            <span key={leg.routeId} className="row">
              {i > 0 && <span aria-hidden="true">→</span>}
              <CodeBadge code={leg.code} type={leg.vehicleType} size="lg" />
            </span>
          ))}
        </div>
        <p className="muted" style={{ margin: 0 }}>{origin.name} → {destination.name}</p>

        <RouteMap legs={option.legs} />

        <section className="card">
          <h3>Step-by-step</h3>
          <ol className="steps">
            {option.steps.map((s, i) => <li key={i} className={s.type}>{s.text}</li>)}
          </ol>
        </section>

        {error && <div className="alert alert-error">{error}</div>}
        <button type="button" className="btn btn-secondary btn-block" onClick={save} disabled={saved}>
          {saved ? '★ Saved' : '☆ Save this route'}
        </button>
      </main>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
