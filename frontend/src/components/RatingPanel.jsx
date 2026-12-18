// Ratings for one jeepney route: average, star breakdown, the commuter's own rating, latest comments.
import { useEffect, useState } from 'react';
import Stars from './Stars.jsx';
import { api } from '../api/client.js';

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export default function RatingPanel({ routeId, code, compact = false }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ rating: 0, comment: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/jeepney-routes/${routeId}/ratings`).then((d) => {
    setData(d);
    setForm({ rating: d.mine?.rating || 0, comment: d.mine?.comment || '' });
  }).catch(() => {});
  useEffect(() => { setMsg({ type: '', text: '' }); load(); }, [routeId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api.put(`/jeepney-routes/${routeId}/rating`, form);
      setMsg({ type: 'success', text: d.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (!data) return null;
  const max = Math.max(1, ...data.stars.map((s) => s.count));
  return (
    <section className="card stack rating-panel">
      <div className="row">
        <h3 style={{ margin: 0 }}>{compact ? `Rate ${code}` : 'Ratings'}</h3>
        <span className="spacer" />
        {data.count > 0
          ? <span className="row" style={{ gap: 6 }}><strong className="rating-avg">{data.average.toFixed(1)}</strong><Stars value={data.average} size={16} /><span className="caption">({data.count})</span></span>
          : <span className="caption">No ratings yet</span>}
      </div>

      {!compact && data.count > 0 && (
        <div className="star-bars">
          {data.stars.map((s) => (
            <div key={s.stars} className="star-bar">
              <span className="caption">{s.stars}★</span>
              <span className="bar-track"><span style={{ width: `${(s.count / max) * 100}%` }} /></span>
              <span className="caption">{s.count}</span>
            </div>
          ))}
        </div>
      )}

      <form className="stack" onSubmit={save}>
        <div className="row">
          <Stars value={form.rating} onChange={(rating) => setForm({ ...form, rating })} size={28} label={`Your rating for ${code}`} />
          <span className="caption">{form.rating ? WORDS[form.rating] : (data.mine ? '' : 'Tap a star')}</span>
        </div>
        <textarea className="input" rows={2} maxLength={500} placeholder="Add a comment (optional), e.g. crowded at 5 PM" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} aria-label="Comment" />
        {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <button className="btn btn-secondary" disabled={busy || !form.rating}>{data.mine ? 'Update my rating' : 'Submit rating'}</button>
      </form>

      {!compact && data.recent.length > 0 && (
        <ul className="reviews">
          {data.recent.map((r, i) => (
            <li key={i}>
              <div className="row" style={{ gap: 6 }}><Stars value={r.rating} size={13} /><strong className="caption">{r.first_name}</strong></div>
              <p style={{ margin: '2px 0 0' }}>{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
