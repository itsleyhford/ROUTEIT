// 13 – Saved Routes (Saved Routes Management)
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import Toast from '../../components/Toast.jsx';
import { api } from '../../api/client.js';

export default function SavedRoutes() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [toRemove, setToRemove] = useState(null);
  const [toast, setToast] = useState('');
  const [editing, setEditing] = useState(null); // { id, label } while renaming

  const load = () => api.get('/saved-routes').then((d) => setItems(d.savedRoutes)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function saveName(e) {
    e.preventDefault();
    setError('');
    try {
      const d = await api.patch(`/saved-routes/${editing.id}`, { label: editing.label });
      setEditing(null);
      setToast(d.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmRemove() {
    await api.del(`/saved-routes/${toRemove.id}`);
    setToRemove(null);
    setToast('Route removed');
    load();
  }

  return (
    <main className="page">
      <TopBar title="Saved Routes" subtitle={items ? `${items.length} saved route(s)` : null} />
      <div className="stack">
        {error && <div className="alert alert-error">{error}</div>}
        {items?.length === 0 && (
          <div className="empty-state">
            <h3>No saved routes yet</h3>
            <p>Save a route from its details page to find it here quickly.</p>
            <Link to="/home" className="btn btn-primary">Find a route</Link>
          </div>
        )}
        <div className="card-grid">
        {items?.map((s) => (
          <div key={s.id} className="card saved-card">
            <button
              type="button"
              className="card-link"
              style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', width: '100%', cursor: 'pointer', font: 'inherit' }}
              onClick={() => navigate('/route', { state: { option: s.option, origin: s.origin, destination: s.destination, savedId: s.id } })}
            >
              <div className="row" style={{ flexWrap: 'wrap' }}>
                {s.option.legs.map((l) => <CodeBadge key={l.routeId ?? l.code} code={l.code} type={l.vehicleType} />)}
              </div>
              {editing?.id !== s.id && (
                <>
                  <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{s.label || `${s.origin.name} → ${s.destination.name}`}</p>
                  {s.label && <p className="caption" style={{ margin: 0 }}>{s.origin.name} → {s.destination.name}</p>}
                </>
              )}
            </button>
            {editing?.id === s.id ? (
              <form className="stack" onSubmit={saveName}>
                <label className="caption" htmlFor={`name-${s.id}`}>Name</label>
                <input id={`name-${s.id}`} className="input" maxLength={120} autoFocus placeholder="e.g. Home to school" value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} />
                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn btn-primary btn-sm">Save name</button>
                </div>
              </form>
            ) : (
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ id: s.id, label: s.label || '' })}>Rename</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setToRemove(s)}>Remove</button>
              </div>
            )}
          </div>
        ))}
        </div>
      </div>
      {toRemove && (
        <ConfirmModal
          title="Remove saved route?"
          message={`${toRemove.origin.name} → ${toRemove.destination.name} (${toRemove.routeCodes}) will be removed from your saved routes.`}
          confirmLabel="Remove"
          onConfirm={confirmRemove}
          onCancel={() => setToRemove(null)}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </main>
  );
}
