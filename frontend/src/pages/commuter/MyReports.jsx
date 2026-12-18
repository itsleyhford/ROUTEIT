// My Reports: the problems this commuter reported, their status and the admin's reply.
import { useEffect, useState } from 'react';
import TopBar from '../../components/TopBar.jsx';
import CodeBadge from '../../components/CodeBadge.jsx';
import { api } from '../../api/client.js';

const STATUS = { pending: 'Waiting for review', resolved: 'Resolved', dismissed: 'Dismissed' };
const when = (s) => new Date(s.replace(' ', 'T')).toLocaleString();

export default function MyReports() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/reports/mine').then(setData).catch((e) => setError(e.message)); }, []);

  return (
    <main className="page">
      <TopBar title="My Reports" subtitle="Problems you reported about jeepney routes, and what the ROUTE IT team did about them." />
      {error && <div className="alert alert-error">{error}</div>}
      {data?.reports.length === 0 && (
        <div className="empty-state">
          <h3>No reports yet</h3>
          <p>See something wrong on a route? Open the route and click <strong>Report a problem</strong>.</p>
        </div>
      )}
      <div className="card-grid">
        {data?.reports.map((r) => (
          <article key={r.id} className="card stack report-card">
            <div className="row">
              {r.route_code && <CodeBadge code={r.route_code} type={r.vehicle_type} size="md" />}
              <strong>{data.issueTypes[r.issue_type]}</strong>
              <span className="spacer" />
              <span className={`pill ${r.status}`}>{STATUS[r.status]}</span>
            </div>
            <p style={{ margin: 0 }}>{r.message}</p>
            <span className="caption">Sent {when(r.created_at)}</span>
            {r.admin_reply && (
              <div className="admin-reply">
                <span className="caption"><strong>ROUTE IT team</strong> · {when(r.resolved_at)}</span>
                <p style={{ margin: '4px 0 0' }}>{r.admin_reply}</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
