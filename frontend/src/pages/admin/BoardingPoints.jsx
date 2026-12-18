// 55 – Boarding Points, 56 – Add / 57 – Edit Boarding Point (click the map to pin)
import { useEffect, useState } from 'react';
import RouteMap from '../../components/RouteMap.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api, qs } from '../../api/client.js';

const EMPTY = { id: null, name: '', landmarkHint: '', street: '', barangay: '', latitude: '', longitude: '', isTransferPoint: false };

export default function BoardingPoints() {
  const [q, setQ] = useState('');
  const [points, setPoints] = useState(null);
  const [form, setForm] = useState(null); // null = list only, object = form open
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get(`/admin/boarding-points${qs({ q })}`).then((d) => setPoints(d.boardingPoints)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = (p) => setForm({ id: p.id, name: p.name, landmarkHint: p.landmark_hint || '', street: p.street || '', barangay: p.barangay || '', latitude: p.latitude, longitude: p.longitude, isTransferPoint: Boolean(p.is_transfer_point) });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (form.id) await api.put(`/admin/boarding-points/${form.id}`, form);
      else await api.post('/admin/boarding-points', form);
      setForm(null);
      load();
    } catch (err) { setError(err.message); }
  }

  async function confirmDelete() {
    try { await api.del(`/admin/boarding-points/${toDelete.id}`); load(); } catch (err) { setError(err.message); }
    setToDelete(null);
  }

  const pin = form && form.latitude !== '' && form.longitude !== '' ? { latitude: Number(form.latitude), longitude: Number(form.longitude) } : null;

  return (
    <>
      <div className="admin-header">
        <h1>Boarding Points</h1><span className="spacer" />
        <button type="button" className="btn btn-primary" onClick={() => setForm(EMPTY)}>+ Add Boarding Point</button>
      </div>
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {form && (
        <form className="split card" style={{ marginBottom: 24 }} onSubmit={submit}>
          <div className="stack">
            <h3>{form.id ? 'Edit boarding point' : 'New boarding point'}</h3>
            <div className="field"><label htmlFor="b-name">Name</label><input id="b-name" className="input" value={form.name} onChange={set('name')} /></div>
            <div className="field"><label htmlFor="b-hint">Landmark hint</label><input id="b-hint" className="input" value={form.landmarkHint} onChange={set('landmarkHint')} placeholder='e.g. "in front of USC TC main gate"' /></div>
            <div className="form-grid">
              <div className="field"><label htmlFor="b-street">Street</label><input id="b-street" className="input" value={form.street} onChange={set('street')} /></div>
              <div className="field"><label htmlFor="b-brgy">Barangay</label><input id="b-brgy" className="input" value={form.barangay} onChange={set('barangay')} /></div>
              <div className="field"><label htmlFor="b-lat">Latitude</label><input id="b-lat" className="input" value={form.latitude} onChange={set('latitude')} /></div>
              <div className="field"><label htmlFor="b-lng">Longitude</label><input id="b-lng" className="input" value={form.longitude} onChange={set('longitude')} /></div>
            </div>
            <label className="row"><input type="checkbox" checked={form.isTransferPoint} onChange={set('isTransferPoint')} /> Transfer point</label>
            <div className="row">
              <button className="btn btn-primary" disabled={!form.name || !pin}>Save</button>
              <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </div>
          <div>
            <p className="caption">Click the map to pin the exact location.</p>
            <RouteMap pin={pin} onPick={(c) => setForm((f) => ({ ...f, latitude: c.latitude.toFixed(7), longitude: c.longitude.toFixed(7) }))} tall />
          </div>
        </form>
      )}
      <div className="toolbar"><input className="input" placeholder="Search name, landmark or street" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {points?.length === 0 ? <div className="empty-state">No boarding points yet.</div> : (
        <table className="table">
          <thead><tr><th>Name</th><th>Landmark hint</th><th>Street</th><th>Routes</th><th>Transfer</th><th /></tr></thead>
          <tbody>
            {points?.map((p) => (
              <tr key={p.id} className="clickable" onClick={() => edit(p)}>
                <td><strong>{p.name}</strong></td><td>{p.landmark_hint}</td><td>{p.street}</td><td>{p.route_count}</td>
                <td>{p.is_transfer_point ? 'Yes' : '—'}</td>
                <td><button type="button" className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setToDelete(p); }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {toDelete && <ConfirmModal title={`Delete ${toDelete.name}?`} message="You can only delete a boarding point that no route uses." confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />}
    </>
  );
}
