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
  const [pick, setPick] = useState('');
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

  function addStop() {
    const p = points.find((x) => String(x.id) === pick);
    if (p) setStops([...stops, p]);
    setPick('');
  }
  function move(i, dir) {
    const next = [...stops];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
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

          <h3>Stops in order</h3>
          {stops.length === 0 && <p className="caption">Add at least 2 stops.</p>}
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            {stops.map((s, i) => (
              <li key={`${s.id}-${i}`} className="row" style={{ display: 'list-item' }}>
                <span className="row">
                  <span style={{ flex: 1 }}>{s.name}</span>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={i === stops.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStops(stops.filter((_, j) => j !== i))}>Remove</button>
                </span>
              </li>
            ))}
          </ol>
          <div className="row">
            <select className="input" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Boarding point to add">
              <option value="">Choose a boarding point…</option>
              {points.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button type="button" className="btn btn-secondary" onClick={addStop} disabled={!pick}>Add stop</button>
          </div>
          <button className="btn btn-primary" disabled={!form.code || !form.name || stops.length < 2}>{isEdit ? 'Save changes' : 'Add route'}</button>
        </div>
        <RouteMap stops={stops} tall />
      </form>
    </>
  );
}
