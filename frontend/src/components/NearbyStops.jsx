// "Use my location": finds the boarding points closest to the commuter (browser geolocation)
// and lets them start their trip from one. If location is blocked or unavailable, they can
// pick a starting stop on the map instead.
import { useState } from 'react';
import RouteMap from './RouteMap.jsx';
import CodeBadge from './CodeBadge.jsx';
import { api, qs } from '../api/client.js';

const GEO_ERRORS = {
  1: 'Location permission was denied.',
  2: 'Your location is not available right now.',
  3: 'Finding your location took too long.',
};

export default function NearbyStops({ onStart }) {
  const [state, setState] = useState({ status: 'idle' }); // idle | locating | found | fallback

  async function showFallback(reason) {
    try {
      const d = await api.get('/places/points');
      setState({ status: 'fallback', reason, points: d.points });
    } catch (e) {
      setState({ status: 'fallback', reason, points: [], error: e.message });
    }
  }

  function locate() {
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      showFallback('This browser cannot share your location here.');
      return;
    }
    setState({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const here = { latitude: coords.latitude, longitude: coords.longitude };
          const d = await api.get(`/places/nearest${qs({ lat: here.latitude, lng: here.longitude })}`);
          setState({ status: 'found', here, points: d.points, farAway: d.farAway });
        } catch (e) {
          showFallback(e.message);
        }
      },
      (err) => showFallback(GEO_ERRORS[err.code] || 'We could not get your location.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  function start(p) {
    onStart(p);
    setState({ status: 'idle' });
  }

  if (state.status === 'idle' || state.status === 'locating') {
    return (
      <button type="button" className="locate-btn" onClick={locate} disabled={state.status === 'locating'}>
        <span aria-hidden="true">◎</span> {state.status === 'locating' ? 'Finding your location…' : 'Use my location'}
      </button>
    );
  }

  return (
    <section className="nearby card" aria-live="polite">
      <div className="row">
        <h3 style={{ margin: 0 }}>{state.status === 'found' ? 'Boarding points near you' : 'Choose your starting point'}</h3>
        <span className="spacer" />
        <button type="button" className="link-btn caption" onClick={() => setState({ status: 'idle' })}>Close</button>
      </div>
      {state.status === 'fallback' && (
        <div className="alert alert-info">{state.reason} Click a boarding point on the map to start from there, or type your starting point above.</div>
      )}
      {state.farAway && <div className="alert alert-info">You seem to be outside Cebu City. These are the closest stops we know.</div>}
      {state.error && <div className="alert alert-error">{state.error}</div>}
      <div className="nearby-grid">
        <RouteMap
          choices={state.points}
          onChoose={start}
          chooseHint="click to start here"
          pin={state.here}
          stops={[]}
        />
        {state.status === 'found' && (
          <ol className="nearby-list">
            {state.points.map((p) => (
              <li key={p.id}>
                <div style={{ flex: 1 }}>
                  <strong>{p.name}</strong>
                  <div className="caption">{p.distanceKm < 1 ? `${Math.round(p.distanceKm * 1000)} m away` : `${p.distanceKm} km away`}{p.landmark_hint ? ` · ${p.landmark_hint}` : ''}</div>
                  {p.codes && <div className="row" style={{ flexWrap: 'wrap', gap: 4, marginTop: 4 }}>{p.codes.split(',').map((c) => { const [code, type] = c.split(':'); return <CodeBadge key={code} code={code} type={type} />; })}</div>}
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => start(p)}>Start here</button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
