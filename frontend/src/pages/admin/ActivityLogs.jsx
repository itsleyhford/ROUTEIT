// 61 – Activity Logs: filter by date range, action and user; open a log's details; export to CSV
import { useEffect, useState } from 'react';
import { api, qs, download } from '../../api/client.js';

const today = new Date().toISOString().slice(0, 10);
const weekAgo = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);

export default function ActivityLogs() {
  const [filters, setFilters] = useState({ from: weekAgo, to: today, action: '', user: '', page: 1 });
  const [userText, setUserText] = useState('');
  const [exporting, setExporting] = useState(false);
  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api.get(`/admin/activity-logs${qs(filters)}`).then(setData).catch((e) => setError(e.message));
  }, [filters]);

  // Wait until the admin stops typing before searching by user.
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.user === userText ? f : { ...f, user: userText, page: 1 })), 300);
    return () => clearTimeout(t);
  }, [userText]);

  async function exportCsv() {
    setExporting(true);
    setError('');
    try {
      const { page, ...rest } = filters; // export every matching row, not just this page
      await download(`/admin/activity-logs/export${qs(rest)}`, 'routeit-activity-logs.csv');
    } catch (e) {
      setError(e.message);
    } finally {
      setExporting(false);
    }
  }

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value, page: 1 });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="admin-header">
        <h1>Activity Logs</h1>
        <span className="spacer" />
        <button type="button" className="btn btn-secondary" onClick={exportCsv} disabled={exporting || !data?.total}>{exporting ? 'Exporting…' : '⇩ Export CSV'}</button>
      </div>
      <div className="toolbar">
        <div className="field"><label htmlFor="f-from">From</label><input id="f-from" type="date" className="input" value={filters.from} onChange={set('from')} /></div>
        <div className="field"><label htmlFor="f-to">To</label><input id="f-to" type="date" className="input" value={filters.to} onChange={set('to')} /></div>
        <div className="field"><label htmlFor="f-action">Action</label>
          <select id="f-action" className="input" value={filters.action} onChange={set('action')}>
            <option value="">All actions</option>
            {data?.actions.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="f-user">User</label><input id="f-user" className="input" placeholder="Name or email" value={userText} onChange={(e) => setUserText(e.target.value)} /></div>
        <div className="field toolbar-count"><span className="caption">{data ? `${data.total} matching log(s)` : ''}</span></div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {data?.logs.length === 0 ? <div className="empty-state">No activity matches these filters.</div> : (
        <table className="table">
          <thead><tr><th>Date &amp; time</th><th>User</th><th>Action</th><th>Details</th></tr></thead>
          <tbody>
            {data?.logs.map((l) => (
              <tr key={l.id} className="clickable" onClick={() => setDetail(l)}>
                <td className="caption">{l.created_at}</td>
                <td>{l.full_name || 'Deleted user'}<div className="caption">{l.role}</div></td>
                <td><strong>{l.action}</strong></td>
                <td className="caption">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data && pages > 1 && (
        <div className="row" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-ghost btn-sm" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
          <span className="caption">Page {filters.page} of {pages}</span>
          <button type="button" className="btn btn-ghost btn-sm" disabled={filters.page >= pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
        </div>
      )}
      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)} role="presentation">
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>Log details</h3>
            <dl className="caption" style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8 }}>
              <dt>Date &amp; time</dt><dd>{detail.created_at}</dd>
              <dt>User</dt><dd>{detail.full_name} ({detail.email})</dd>
              <dt>Action</dt><dd>{detail.action}</dd>
              <dt>Record</dt><dd>{detail.entity_type ? `${detail.entity_type} #${detail.entity_id}` : '—'}</dd>
              <dt>Details</dt><dd>{detail.details || '—'}</dd>
            </dl>
            <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setDetail(null)}>Close</button></div>
          </div>
        </div>
      )}
    </>
  );
}
