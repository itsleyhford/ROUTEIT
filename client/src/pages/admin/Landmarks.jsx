// 58 – Landmarks & Aliases: other names commuters use for a place,
// so route search understands "Ayala", "USC TC", "Fuente".
import { useEffect, useState } from 'react';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api, qs } from '../../api/client.js';

const EMPTY = { id: null, name: '', boardingPointId: '', description: '', aliases: '' };

export default function Landmarks() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState(null);
  const [points, setPoints] = useState([]);
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get(`/admin/landmarks${qs({ q })}`).then((d) => setRows(d.landmarks)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api.get('/admin/boarding-points').then((d) => setPoints(d.boardingPoints)); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (form.id) await api.put(`/admin/landmarks/${form.id}`, form);
      else await api.post('/admin/landmarks', form);
      setForm(null);
      load();
    } catch (err) { setError(err.message); }
  }

  async function confirmDelete() {
    try { await api.del(`/admin/landmarks/${toDelete.id}`); load(); } catch (err) { setError(err.message); }
    setToDelete(null);
  }

  return (
    <>
      <div className="admin-header">
        <h1>Landmarks &amp; Aliases</h1><span className="spacer" />
        <button type="button" className="btn btn-primary" onClick={() => setForm(EMPTY)}>+ Add Landmark</button>
      </div>
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {form && (
        <form className="card stack" style={{ marginBottom: 24, maxWidth: 640 }} onSubmit={submit}>
          <h3>{form.id ? 'Edit landmark' : 'New landmark'}</h3>
          <div className="field"><label htmlFor="l-name">Landmark name</label><input id="l-name" className="input" value={form.name} onChange={set('name')} /></div>
          <div className="field"><label htmlFor="l-point">Nearest boarding point</label>
            <select id="l-point" className="input" value={form.boardingPointId} onChange={set('boardingPointId')}>
              <option value="">Choose…</option>
              {points.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="l-alias">Aliases (separate with commas)</label><input id="l-alias" className="input" value={form.aliases} onChange={set('aliases')} placeholder="e.g. Ayala, Ayala Mall" /></div>
          <div className="field"><label htmlFor="l-desc">Description</label><input id="l-desc" className="input" value={form.description} onChange={set('description')} /></div>
          <div className="row">
            <button className="btn btn-primary" disabled={!form.name || !form.boardingPointId}>Save</button>
            <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      <div className="toolbar"><input className="input" placeholder="Search landmark or alias" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {rows?.length === 0 ? <div className="empty-state">No landmarks found.</div> : (
        <table className="table">
          <thead><tr><th>Landmark</th><th>Aliases</th><th>Boarding point</th><th /></tr></thead>
          <tbody>
            {rows?.map((l) => (
              <tr key={l.id} className="clickable" onClick={() => setForm({ id: l.id, name: l.name, boardingPointId: l.boarding_point_id, description: l.description || '', aliases: l.aliases.join(', ') })}>
                <td><strong>{l.name}</strong></td>
                <td>{l.aliases.join(', ') || '—'}</td>
                <td>{l.boarding_point_name}</td>
                <td><button type="button" className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setToDelete(l); }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {toDelete && <ConfirmModal title={`Delete ${toDelete.name}?`} message="Its aliases will be deleted too." confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />}
    </>
  );
}
