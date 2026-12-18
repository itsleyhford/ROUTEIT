// 51 – Route List (admin home)
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CodeBadge from '../../components/CodeBadge.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api, qs } from '../../api/client.js';

export default function RouteList() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ q: '', type: '' });
  const [routes, setRoutes] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get(`/admin/routes${qs(filters)}`).then((d) => setRoutes(d.routes)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  async function confirmDelete() {
    try {
      await api.del(`/admin/routes/${toDelete.id}`);
      setToDelete(null);
      load();
    } catch (e) {
      setError(e.message);
      setToDelete(null);
    }
  }

  return (
    <>
      <div className="admin-header">
        <h1>Routes</h1><span className="spacer" />
        <Link to="/admin/routes/new" className="btn btn-primary">+ Add Route</Link>
      </div>
      <div className="toolbar">
        <input className="input" placeholder="Search code or name" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select className="input" style={{ maxWidth: 180 }} value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All types</option><option value="traditional">Traditional</option><option value="modern">Modern</option>
        </select>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {routes?.length === 0 ? (
        <div className="empty-state">No routes found.</div>
      ) : (
        <table className="table">
          <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Stops</th><th>Rating</th><th>Status</th><th>Updated</th><th /></tr></thead>
          <tbody>
            {routes?.map((r) => (
              <tr key={r.id} className="clickable" onClick={() => navigate(`/admin/routes/${r.id}`)}>
                <td><CodeBadge code={r.code} type={r.vehicle_type} /></td>
                <td>{r.name}</td>
                <td style={{ textTransform: 'capitalize' }}>{r.vehicle_type}</td>
                <td>{r.stop_count}</td>
                <td>{r.avg_rating === null ? <span className="caption">–</span> : <span className="row" style={{ gap: 4 }}><span className="stars" aria-hidden="true"><span className="on">★</span></span><strong>{Number(r.avg_rating).toFixed(1)}</strong><span className="caption">({r.rating_count})</span></span>}</td>
                <td><span className={`pill ${r.is_active ? 'active' : 'deactivated'}`}>{r.is_active ? 'Active' : 'Inactive'}</span></td>
                <td className="caption">{r.updated_at}</td>
                <td><button type="button" className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setToDelete(r); }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {toDelete && (
        <ConfirmModal title={`Delete route ${toDelete.code}?`} message="Its stops will be removed too. Commuters will no longer see this route." confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
      )}
    </>
  );
}
