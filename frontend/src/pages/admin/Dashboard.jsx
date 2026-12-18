// Admin Dashboard: first screen after admin log in. Every number is a live MySQL count.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CodeBadge from '../../components/CodeBadge.jsx';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

const ACTION_LABELS = {
  LOGIN: 'logged in', LOGOUT: 'logged out', REGISTER: 'registered',
  ROUTE_CREATE: 'added route', ROUTE_UPDATE: 'updated route', ROUTE_DELETE: 'deleted route',
  BOARDING_POINT_CREATE: 'added boarding point', BOARDING_POINT_UPDATE: 'updated boarding point', BOARDING_POINT_DELETE: 'deleted boarding point',
  LANDMARK_CREATE: 'added landmark', LANDMARK_UPDATE: 'updated landmark', LANDMARK_DELETE: 'deleted landmark',
  SAVED_ROUTE_CREATE: 'saved a route', SAVED_ROUTE_DELETE: 'removed a saved route',
  ACCOUNT_DEACTIVATE: 'deactivated', ACCOUNT_REACTIVATE: 'reactivated', ACCOUNT_RESET: 'reset the account of',
  PROFILE_UPDATE: 'updated their profile',
};

const dayLabel = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'short' });

function StatCard({ label, value, sub, to, accent = 'red' }) {
  const body = (
    <>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value ?? '—'}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </>
  );
  return to
    ? <Link to={to} className={`stat-card ${accent}`}>{body}</Link>
    : <div className={`stat-card ${accent}`}>{body}</div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  const c = data?.counts || {};
  const maxDay = Math.max(1, ...(data?.perDay || []).map((d) => d.total));
  const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <>
      <div className="admin-header">
        <div>
          <h1 style={{ marginBottom: 0 }}>Dashboard</h1>
          <span className="caption">Maayong adlaw, {user?.fullName}! · {today}</span>
        </div>
        <span className="spacer" />
        <Link to="/admin/routes/new" className="btn btn-primary">+ Add Route</Link>
        <Link to="/admin/boarding-points" className="btn btn-secondary">+ Boarding Point</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <StatCard label="Jeepney routes" value={c.routes} sub={`${c.activeRoutes ?? 0} active · ${c.traditionalRoutes ?? 0} traditional · ${c.modernRoutes ?? 0} modern`} to="/admin/routes" />
        <StatCard label="Boarding points" value={c.boardingPoints} sub={`${c.transferPoints ?? 0} transfer points`} to="/admin/boarding-points" accent="navy" />
        <StatCard label="Landmarks" value={c.landmarks} sub={`${c.aliases ?? 0} aliases for search`} to="/admin/landmarks" accent="yellow" />
        <StatCard label="Commuters" value={c.commuters} sub={`${c.activeCommuters ?? 0} active · ${c.deactivatedCommuters ?? 0} deactivated`} to="/admin/users" accent="navy" />
        <StatCard label="New this week" value={c.newCommutersThisWeek} sub="commuter sign-ups" to="/admin/users" />
        <StatCard label="Saved routes" value={c.savedRoutes} sub="by all commuters" accent="yellow" />
        <StatCard label="Activity today" value={c.activityToday} sub="log entries" to="/admin/activity-logs" accent="navy" />
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="row"><h3 style={{ margin: 0 }}>Activity, last 7 days</h3><span className="spacer" /><Link to="/admin/activity-logs" className="caption">View logs →</Link></div>
          <div className="bar-chart" role="img" aria-label={`Activity per day: ${(data?.perDay || []).map((d) => `${dayLabel(d.day)} ${d.total}`).join(', ')}`}>
            {(data?.perDay || []).map((d) => (
              <div className="bar-col" key={d.day} title={`${d.day}: ${d.total}`}>
                <span className="bar-value">{d.total}</span>
                <div className="bar" style={{ height: `${(d.total / maxDay) * 100}%` }} />
                <span className="bar-label">{dayLabel(d.day)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h3>Most saved routes</h3>
          {data?.popularCodes.length === 0 && <p className="caption">No saved routes yet.</p>}
          <ol className="rank-list">
            {data?.popularCodes.map((p) => (
              <li key={p.route_codes}>
                <span className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
                  {p.legs.map((l, i) => (
                    <span key={i} className="row" style={{ gap: 4 }}>{i > 0 && '→'}<CodeBadge code={l.code} type={l.type} /></span>
                  ))}
                </span>
                <span className="caption">{p.saves} save{p.saves > 1 ? 's' : ''}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <div className="row"><h3 style={{ margin: 0 }}>Recent activity</h3><span className="spacer" /><Link to="/admin/activity-logs" className="caption">All →</Link></div>
          <ul className="feed">
            {data?.recentActivity.map((l) => (
              <li key={l.id}>
                <strong>{l.full_name || 'Deleted user'}</strong> {ACTION_LABELS[l.action] || l.action}
                {l.details && <span className="muted"> {l.details}</span>}
                <div className="caption">{l.created_at}</div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="row"><h3 style={{ margin: 0 }}>Newest commuters</h3><span className="spacer" /><Link to="/admin/users" className="caption">Manage →</Link></div>
          <ul className="feed">
            {data?.newestCommuters.map((u) => (
              <li key={u.id}><strong>{u.full_name}</strong> <span className="muted">{u.mobile}</span><div className="caption">Joined {u.created_at}</div></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card" style={{ marginTop: 24 }}>
        <h3>Quick actions</h3>
        <div className="quick-grid">
          <Link to="/admin/boarding-points" className="quick-link"><b>＋</b>Add a boarding point<small>Data entry</small></Link>
          <Link to="/admin/routes" className="quick-link"><b>✎</b>Edit or delete routes<small>Update · Delete</small></Link>
          <Link to="/admin/users" className="quick-link"><b>⇄</b>Manage commuter accounts<small>Transaction</small></Link>
          <Link to="/admin/activity-logs" className="quick-link"><b>☰</b>Review activity logs<small>Display</small></Link>
        </div>
      </section>
    </>
  );
}
