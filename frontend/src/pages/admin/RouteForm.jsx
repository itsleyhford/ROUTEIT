// 52 – Add Route / 54 – Edit Route: jeepney code, route path and ordered stops
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RouteMap from '../../components/RouteMap.jsx';
import { api } from '../../api/client.js';

const EMPTY = { code: '', name: '', vehicleType: 'traditional', pathDescription: '', isActive: true };

export default function RouteForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [stops, setStops] = useState([]);       // ordered boarding points
  const [points, setPoints] = useState([]);     // all boarding points to choose from
  const [dragFrom, setDragFrom] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/boarding-points').then((d) => setPoints(d.boardingPoints));
    if (isEdit) {
      api.get(`/admin/routes/${id}`).then(({ route, stops: s }) => {
        setForm({ code: route.code, name: route.name, vehicleType: route.vehicle_type, pathDescription: route.path_description || '', isActive: Boolean(route.is_active) });
        setStops(s);
      }).catch((e) => setError(e.message));
    }
  }, [id, isEdit]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  // Map click: add the boarding point as the next stop, or remove it if it is already a stop.
  function toggleStop(p) {
    setStops((cur) => (cur.some((s) => s.id === p.id) ? cur.filter((s) => s.id !== p.id) : [...cur, p]));
  }
  function addFromList(e) {
    const p = points.find((x) => String(x.id) === e.target.value);
    if (p && !stops.some((s) => s.id === p.id)) setStops([...stops, p]);
  }
  function moveTo(from, to) {
    if (from === to || to < 0 || to >= stops.length) return;
    const next = [...stops];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setStops(next);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const body = { ...form, stopIds: stops.map((s) => s.id) };
    try {
      if (isEdit) await api.put(`/admin/routes/${id}`, body);
      else await api.post('/admin/routes', body);
      navigate('/admin/routes');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="admin-header">
        <Link to="/admin/routes" className="btn btn-ghost">← Routes</Link>
        <h1>{isEdit ? `Edit Route ${form.code}` : 'Add Route'}</h1>
      </div>
      <form className="split" onSubmit={submit}>
        <div className="card stack">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-grid">
            <div className="field"><label htmlFor="r-code">Jeepney code</label><input id="r-code" className="input" value={form.code} onChange={set('code')} placeholder="e.g. 17B" /></div>
            <div className="field"><label htmlFor="r-type">Type</label>
              <select id="r-type" className="input" value={form.vehicleType} onChange={set('vehicleType')}>
                <option value="traditional">Traditional</option><option value="modern">Modern</option>
              </select>
            </div>
            <div className="field full"><label htmlFor="r-name">Route name</label><input id="r-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g. Apas – Carbon" /></div>
            <div className="field full"><label htmlFor="r-path">Route path (streets)</label><textarea id="r-path" className="input" rows={2} value={form.pathDescription} onChange={set('pathDescription')} /></div>
            <label className="row full"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active (visible to commuters)</label>
          </div>

          <div className="row"><h3 style={{ margin: 0 }}>Route path: stops in order</h3><span className="spacer" /><span className="caption">{stops.length} stop(s)</span></div>
          <p className="caption" style={{ margin: 0 }}>Click boarding points on the map in the order the jeepney passes them. Drag a stop (or use ↑ ↓) to reorder. Click a numbered stop on the map or × to remove it.</p>
          {stops.length === 0 && <div className="alert alert-info">No stops yet. A route needs at least 2.</div>}
          <ol className="stop-order">
            {stops.map((s, i) => (
              <li
                key={`${s.id}-${i}`}
                draggable="true"
                className={dragFrom === i ? 'dragging' : ''}
                onDragStart={() => setDragFrom(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { moveTo(dragFrom, i); setDragFrom(null); }}
                onDragEnd={() => setDragFrom(null)}
              >
                <span className="stop-num">{i + 1}</span>
                <span style={{ flex: 1 }}>{s.name}{i === 0 && <span className="caption"> · start</span>}{i === stops.length - 1 && i > 0 && <span className="caption"> · end</span>}</span>
                <button type="button" className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => moveTo(i, i - 1)} aria-label={`Move ${s.name} up`}>↑</button>
                <button type="button" className="btn btn-ghost btn-sm" disabled={i === stops.length - 1} onClick={() => moveTo(i, i + 1)} aria-label={`Move ${s.name} down`}>↓</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStops(stops.filter((_, j) => j !== i))} aria-label={`Remove ${s.name}`}>×</button>
              </li>
            ))}
          </ol>
          <select className="input" value="" onChange={addFromList} aria-label="Add a boarding point from the list">
            <option value="">Or add a stop from the list…</option>
            {points.filter((p) => !stops.some((s) => s.id === p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn btn-primary" disabled={!form.code || !form.name || stops.length < 2}>{isEdit ? 'Save changes' : 'Add route'}</button>
        </div>
        <div className="sticky-panel">
          <RouteMap stops={stops} choices={points} onChoose={toggleStop} tall />
          <div className="map-legend caption">
            <span><i style={{ background: '#fff', borderColor: '#12355B' }} /> Boarding point (click to add)</span>
            <span><i style={{ background: '#C8102E' }} /> Stop on this route (click to remove)</span>
          </div>
        </div>
      </form>
    </>
  );
}
