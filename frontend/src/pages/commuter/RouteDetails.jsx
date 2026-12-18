// 08 – Route Details: step-by-step guidance + 09 map (Navigation Guidance Management)
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import RouteMap from '../../components/RouteMap.jsx';
import Toast from '../../components/Toast.jsx';
import ReportModal from '../../components/ReportModal.jsx';
import RatingPanel from '../../components/RatingPanel.jsx';
import { api } from '../../api/client.js';

export default function RouteDetails() {
  const { state } = useLocation();
  const [toast, setToast] = useState('');
  const [saved, setSaved] = useState(Boolean(state?.savedId));
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [rateLeg, setRateLeg] = useState(0);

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
    <main className="page">
      <TopBar
        title="Route Details"
        back
        subtitle={`${origin.name} → ${destination.name}`}
        right={(
          <div className="row">
            <button type="button" className="btn btn-ghost" onClick={() => setReporting(true)}>⚑ Report a problem</button>
            <button type="button" className="btn btn-secondary" onClick={save} disabled={saved}>
              {saved ? '★ Saved' : '☆ Save this route'}
            </button>
          </div>
        )}
      />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="split-view wide-map">
        <div className="sticky-panel">
          <RouteMap legs={option.legs} tall />
        </div>
        <div className="stack">
          <section className="card">
            <p className="caption" style={{ marginTop: 0 }}>Ride</p>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {option.legs.map((leg, i) => (
                <span key={leg.routeId} className="row">
                  {i > 0 && <span aria-hidden="true">→</span>}
                  <CodeBadge code={leg.code} type={leg.vehicleType} size="lg" />
                </span>
              ))}
            </div>
          </section>
          <section className="card">
            <h3>Step-by-step</h3>
            <ol className="steps">
              {option.steps.map((s, i) => <li key={i} className={s.type}>{s.text}</li>)}
            </ol>
          </section>
          {option.legs.length > 1 && (
            <div className="row" role="tablist" aria-label="Which jeepney to rate">
              <span className="caption">Rate:</span>
              {option.legs.map((l, i) => (
                <button key={l.routeId} type="button" role="tab" aria-selected={rateLeg === i} className={`chip ${rateLeg === i ? 'chip-on' : ''}`} onClick={() => setRateLeg(i)}>{l.code}</button>
              ))}
            </div>
          )}
          <RatingPanel key={option.legs[rateLeg]?.routeId} routeId={option.legs[rateLeg]?.routeId} code={option.legs[rateLeg]?.code} compact />
        </div>
      </div>
      {reporting && (
        <ReportModal
          routes={option.legs.map((l) => ({ id: l.routeId, code: l.code }))}
          summary={`${option.legs.map((l) => l.code).join(' → ')}: ${origin.name} to ${destination.name}`}
          onClose={() => setReporting(false)}
          onSent={(m) => { setReporting(false); setToast(m); }}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </main>
  );
}
