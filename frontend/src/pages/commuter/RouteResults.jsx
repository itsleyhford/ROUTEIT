// 07 – Route Results: jeepney options for an origin and destination
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import RouteOptionCard from '../../components/RouteOptionCard.jsx';
import { api, qs } from '../../api/client.js';
import { addRecentSearch } from '../../utils/recentSearches.js';

export default function RouteResults() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, error: '', data: null });

  useEffect(() => {
    setState({ loading: true, error: '', data: null });
    api.get(`/search/routes${qs(Object.fromEntries(params))}`)
      .then((data) => {
        addRecentSearch(data.origin, data.destination);
        setState({ loading: false, error: '', data });
      })
      .catch((err) => setState({ loading: false, error: err.message, data: null }));
  }, [params]);

  const { loading, error, data } = state;

  return (
    <>
      <TopBar title="Route Results" back />
      <main className="page stack">
        {data && <p className="muted" style={{ margin: 0 }}><strong>{data.origin.name}</strong> → <strong>{data.destination.name}</strong></p>}
        {loading && <div className="empty-state">Finding jeepney routes…</div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {data && data.options.length === 0 && (
          <div className="empty-state">
            <h3>No routes found</h3>
            <p>We don't have a jeepney route between these places yet. Try a nearby landmark.</p>
          </div>
        )}
        {data?.options.map((option) => (
          <RouteOptionCard
            key={option.routeCodes}
            option={option}
            onClick={() => navigate('/route', { state: { option, origin: data.origin, destination: data.destination } })}
          />
        ))}
      </main>
    </>
  );
}
