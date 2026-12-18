// Route Reports: problems commuters reported. The admin replies and marks each one
// Resolved or Dismissed. That step is ONE MySQL transaction across route_reports,
// notifications and activity_logs (see backend/src/controllers/admin/reports.controller.js).
import { useEffect, useState } from 'react';
import CodeBadge from '../../components/CodeBadge.jsx';
import { api, qs } from '../../api/client.js';

const TABS = [['pending', 'Pending'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed'], ['', 'All']];
const LABEL = { pending: 'Pending', resolved: 'Resolved', dismissed: 'Dismissed' };
const when = (s) => (s ? new Date(s.replace(' ', 'T')).toLocaleString() : '');

export default function Reports() {
  const [tab, setTab] = useState('pending');
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = (keepId) => api.get(`/admin/reports${qs({ status: tab })}`).then((d) => {
    setData(d);
    setSelected(keepId ? d.reports.find((r) => r.id === keepId) || null : null);
  }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(r) { setSelected(r); setReply(''); setError(''); setNotice(''); }

  async function handle(status) {
    setBusy(true);
    setError('');
    try {
      const d = await api.patch(`/admin/reports/${selected.id}`, { status, reply });
      setNotice(d.message);
      setReply('');
      await load(tab === 'pending' ? null : selected.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const counts = data?.counts || {};
  return (
    <>
      <div className="admin-header"><h1>Route Reports</h1></div>
      <div className="tabs" role="tablist">
        {TABS.map(([v, l]) => (
          <button key={l} type="button" role="tab" aria-selected={tab === v} className={tab === v ? 'active' : ''} onClick={() => setTab(v)}>
            {l}{v && <span className="count">{counts[v] ?? 0}</span>}
          </button>
        ))}
      </div>
      {notice && <div className="alert alert-success" style={{ marginBottom: 16 }}>{notice}</div>}
      <div className="split">
        {data?.reports.length === 0 ? <div className="empty-state">No {tab || ''} reports.</div> : (
          <table className="table">
            <thead><tr><th>Problem</th><th>Reported by</th><th>Status</th></tr></thead>
            <tbody>
              {data?.reports.map((r) => (
                <tr key={r.id} className={`clickable ${selected?.id === r.id ? 'selected' : ''}`} onClick={() => pick(r)}>
                  <td>
                    <div className="row">{r.route_code && <CodeBadge code={r.route_code} type={r.vehicle_type} />}<strong>{data.issueTypes[r.issue_type]}</strong></div>
                    <div className="caption">{when(r.created_at)}</div>
                  </td>
                  <td>{r.reporter_name}</td>
                  <td><span className={`pill ${r.status}`}>{LABEL[r.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="card stack">
          {!selected && <p className="muted" style={{ margin: 0 }}>Select a report to review it.</p>}
          {selected && (
            <>
              <div className="row">
                {selected.route_code && <CodeBadge code={selected.route_code} type={selected.vehicle_type} size="md" />}
                <h3 style={{ margin: 0 }}>{data.issueTypes[selected.issue_type]}</h3>
                <span className="spacer" />
                <span className={`pill ${selected.status}`}>{LABEL[selected.status]}</span>
              </div>
              <dl className="detail-list">
                <dt>Route</dt><dd>{selected.route_name ? `${selected.route_code} – ${selected.route_name}` : 'Not specified'}</dd>
                {selected.route_summary && (<><dt>Trip</dt><dd>{selected.route_summary}</dd></>)}
                <dt>Reported by</dt><dd>{selected.reporter_name} ({selected.reporter_email})</dd>
                <dt>Sent</dt><dd>{when(selected.created_at)}</dd>
              </dl>
              <blockquote className="admin-reply" style={{ margin: 0 }}>{selected.message}</blockquote>

              {selected.status === 'pending' ? (
                <>
                  {error && <div className="alert alert-error">{error}</div>}
                  <div className="field">
                    <label htmlFor="rep-reply">Reply to the commuter</label>
                    <textarea id="rep-reply" className="input" rows={3} maxLength={1000} placeholder="e.g. Thanks! We moved the Fuente stop for 17B." value={reply} onChange={(e) => setReply(e.target.value)} />
                    <span className="caption">The commuter gets this as a notification.</span>
                  </div>
                  <div className="row">
                    <button type="button" className="btn btn-primary" disabled={busy || reply.trim().length < 5} onClick={() => handle('resolved')}>Mark resolved</button>
                    <button type="button" className="btn btn-ghost" disabled={busy || reply.trim().length < 5} onClick={() => handle('dismissed')}>Dismiss</button>
                  </div>
                  <p className="caption" style={{ margin: 0 }}>
                    Saved as one MySQL transaction: the report, the commuter's notification and the activity log are written together, or not at all.
                  </p>
                </>
              ) : (
                <div>
                  <span className="caption"><strong>{selected.resolved_by_name || 'Admin'}</strong> replied · {when(selected.resolved_at)}</span>
                  <p style={{ margin: '4px 0 0' }}>{selected.admin_reply}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
