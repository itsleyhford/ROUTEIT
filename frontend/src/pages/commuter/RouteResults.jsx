// 07 – Route Results: jeepney options for an origin and destination
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import RouteOptionCard from '../../components/RouteOptionCard.jsx';
import RouteMap from '../../components/RouteMap.jsx';
import { api, qs } from '../../api/client.js';
import { addRecentSearch } from '../../utils/recentSearches.js';

export default function RouteResults() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [preview, setPreview] = useState(0);

  useEffect(() => {
    setState({ loading: true, error: '', data: null });
    api.get(`/search/routes${qs(Object.fromEntries(params))}`)
      .then((data) => {
        addRecentSearch(data.origin, data.destination);
        setState({ loading: false, error: '', data });
        setPreview(0);
      })
      .catch((err) => setState({ loading: false, error: err.message, data: null }));
  }, [params]);

  const { loading, error, data } = state;

  const open = (option) => navigate('/route', { state: { option, origin: data.origin, destination: data.destination } });
  const shown = data?.options[preview];

  return (
    <main className="page">
      <TopBar
        title="Route Results"
        back
        subtitle={data ? <><strong>{data.origin.name}</strong> → <strong>{data.destination.name}</strong>{` · ${data.options.length} option(s)`}</> : null}
      />
      {loading && <div className="empty-state">Finding jeepney routes…</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {data && data.options.length === 0 && (
        <div className="empty-state">
          <h3>No routes found</h3>
          <p>We don't have a jeepney route between these places yet. Try a nearby landmark.</p>
        </div>
      )}
      {data && data.options.length > 0 && (
        <div className="split-view">
          <div className="stack">
            <p className="caption" style={{ margin: 0 }}>Hover an option to preview it on the map. Click it for step-by-step directions.</p>
            {data.options.map((option, i) => (
              <div key={option.routeCodes} className={i === preview ? 'option-wrap selected' : 'option-wrap'} onMouseEnter={() => setPreview(i)} onFocus={() => setPreview(i)}>
                <RouteOptionCard option={option} onClick={() => open(option)} />
              </div>
            ))}
          </div>
          <div className="sticky-panel">
            {shown && <RouteMap legs={shown.legs} tall />}
          </div>
        </div>
      )}
    </main>
  );
}
