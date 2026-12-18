// Route Ratings: average stars per jeepney route (from route_ratings) and the latest comments.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CodeBadge from '../../components/CodeBadge.jsx';
import Stars from '../../components/Stars.jsx';
import { api } from '../../api/client.js';

export default function Ratings() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/admin/ratings').then(setData).catch((e) => setError(e.message)); }, []);

  return (
    <>
      <div className="admin-header">
        <h1>Route Ratings</h1>
        <span className="spacer" />
        {data?.overall.count > 0 && (
          <span className="row" style={{ gap: 8 }}>
            <span className="caption">All routes</span>
            <strong className="rating-avg">{data.overall.average.toFixed(1)}</strong>
            <Stars value={data.overall.average} size={18} />
            <span className="caption">({data.overall.count} ratings)</span>
          </span>
        )}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="split ratings-split">
        <table className="table">
          <thead><tr><th>Route</th><th>Average</th><th>Breakdown (5★ → 1★)</th><th>Ratings</th></tr></thead>
          <tbody>
            {data?.routes.map((r) => {
              const max = Math.max(1, ...r.stars);
              return (
                <tr key={r.id} className="clickable" onClick={() => navigate(`/admin/routes/${r.id}`)}>
                  <td><div className="row"><CodeBadge code={r.code} type={r.vehicle_type} /><span>{r.name}</span></div></td>
                  <td>{r.average === null ? <span className="caption">No ratings</span> : <span className="row" style={{ gap: 6 }}><strong>{r.average.toFixed(1)}</strong><Stars value={r.average} size={14} /></span>}</td>
                  <td>
                    <div className="mini-bars" aria-label={`5 stars: ${r.stars[0]}, 4: ${r.stars[1]}, 3: ${r.stars[2]}, 2: ${r.stars[3]}, 1: ${r.stars[4]}`}>
                      {r.stars.map((n, i) => <span key={i} title={`${5 - i}★: ${n}`} style={{ height: `${Math.max(2, (n / max) * 28)}px` }} />)}
                    </div>
                  </td>
                  <td>{r.count}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <section className="card stack">
          <h3 style={{ margin: 0 }}>Latest comments</h3>
          {data?.comments.length === 0 && <p className="caption">No comments yet.</p>}
          <ul className="reviews" style={{ borderTop: 0, paddingTop: 0 }}>
            {data?.comments.map((c) => (
              <li key={c.id}>
                <div className="row" style={{ gap: 6 }}><CodeBadge code={c.code} type={c.vehicle_type} /><Stars value={c.rating} size={13} /><span className="caption">{c.full_name} · {c.updated_at}</span></div>
                <p style={{ margin: '4px 0 0' }}>{c.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
