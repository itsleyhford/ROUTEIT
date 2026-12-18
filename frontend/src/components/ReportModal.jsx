// "Report a problem" dialog. The commuter picks the jeepney, the kind of problem, and describes it.
// Saves one row in route_reports; an admin reviews it on the Reports page.
import { useState } from 'react';
import { api } from '../api/client.js';

const TYPES = [
  ['wrong_stop', 'Wrong stop or boarding point'],
  ['wrong_code', 'Wrong jeepney code'],
  ['route_changed', 'The route has changed'],
  ['missing_stop', 'A stop is missing'],
  ['other', 'Something else'],
];

// routes: [{ id, code }] the jeepneys this report can be about. summary: short text shown to the admin.
export default function ReportModal({ routes, summary, onClose, onSent }) {
  const [form, setForm] = useState({ routeId: routes[0]?.id || '', issueType: '', message: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const d = await api.post('/reports', { ...form, routeSummary: summary });
      onSent(d.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <form className="modal stack report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3 id="report-title" style={{ margin: 0 }}>Report a problem</h3>
        <p className="caption" style={{ margin: 0 }}>Tell the ROUTE IT team what's wrong. An admin will check it and reply to you.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {routes.length > 1 && (
          <div className="field">
            <label htmlFor="rp-route">Which jeepney?</label>
            <select id="rp-route" className="input" value={form.routeId} onChange={set('routeId')}>
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="rp-type">What's the problem?</label>
          <select id="rp-type" className="input" value={form.issueType} onChange={set('issueType')}>
            <option value="">Choose one…</option>
            {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="rp-msg">Details</label>
          <textarea id="rp-msg" className="input" rows={4} maxLength={1000} placeholder="e.g. The 17B stop at Fuente is on the other side of the circle." value={form.message} onChange={set('message')} />
          <span className="caption">{form.message.trim().length}/1000 · at least 10 characters</span>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy || !form.issueType || form.message.trim().length < 10}>{busy ? 'Sending…' : 'Send report'}</button>
        </div>
      </form>
    </div>
  );
}
