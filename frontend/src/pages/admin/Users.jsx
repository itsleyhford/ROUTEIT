// 59 – User Accounts + 60 – User Details: deactivate, reactivate, reset
import { useEffect, useState } from 'react';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { api, qs } from '../../api/client.js';

export default function Users() {
  const [filters, setFilters] = useState({ q: '', status: '', role: '' });
  const [users, setUsers] = useState(null);
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: 'deactivate' | 'reactivate' | 'reset' }
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get(`/admin/users${qs(filters)}`).then((d) => setUsers(d.users)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (id) => api.get(`/admin/users/${id}`).then(setSelected).catch((e) => setError(e.message));

  async function runAction() {
    const id = selected.user.id;
    setError('');
    try {
      if (confirm.kind === 'reset') {
        const d = await api.post(`/admin/users/${id}/reset`);
        setNotice(`Account reset. Temporary password: ${d.temporaryPassword} (give this to the user; it is shown only once).`);
      } else {
        const d = await api.patch(`/admin/users/${id}/status`, { status: confirm.kind === 'deactivate' ? 'deactivated' : 'active' });
        setNotice(d.message);
      }
      open(id);
      load();
    } catch (err) { setError(err.message); }
    setConfirm(null);
  }

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      <div className="admin-header"><h1>User Accounts</h1></div>
      <div className="toolbar">
        <input className="input" placeholder="Search name, email or mobile" value={filters.q} onChange={set('q')} />
        <select className="input" style={{ maxWidth: 160 }} value={filters.status} onChange={set('status')}>
          <option value="">All status</option><option value="active">Active</option><option value="deactivated">Deactivated</option>
        </select>
        <select className="input" style={{ maxWidth: 160 }} value={filters.role} onChange={set('role')}>
          <option value="">All roles</option><option value="commuter">Commuter</option><option value="admin">Admin</option>
        </select>
      </div>
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {notice && <div className="alert alert-success" style={{ marginBottom: 16 }}>{notice}</div>}
      <div className="split">
        {users?.length === 0 ? <div className="empty-state">No users match your search.</div> : (
          <table className="table">
            <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="clickable" onClick={() => { setNotice(''); open(u.id); }}>
                  <td><strong>{u.full_name}</strong><div className="caption">{u.email}{u.mobile ? ` · ${u.mobile}` : ''}</div></td>
                  <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  <td><span className={`pill ${u.status}`}>{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {selected ? (
          <div className="card stack">
            <h2>{selected.user.full_name}</h2>
            <dl className="caption detail-list">
              <dt>First name</dt><dd>{selected.user.first_name}</dd>
              <dt>Last name</dt><dd>{selected.user.last_name}</dd>
              <dt>Mobile</dt><dd>{selected.user.mobile || '—'}</dd>
              <dt>Email</dt><dd>{selected.user.email}</dd>
              <dt>Role</dt><dd style={{ textTransform: 'capitalize' }}>{selected.user.role}</dd>
              <dt>Status</dt><dd><span className={`pill ${selected.user.status}`}>{selected.user.status}</span></dd>
              <dt>Agreed to terms</dt><dd>{selected.user.terms_accepted_at || '—'}</dd>
            </dl>
            <p className="caption">Joined {selected.user.created_at} · Last login {selected.user.last_login_at || 'never'} · {selected.savedCount} saved route(s)</p>
            <div className="row">
              {selected.user.status === 'active'
                ? <button type="button" className="btn btn-danger" onClick={() => setConfirm({ kind: 'deactivate' })}>Deactivate</button>
                : <button type="button" className="btn btn-primary" onClick={() => setConfirm({ kind: 'reactivate' })}>Reactivate</button>}
              <button type="button" className="btn btn-secondary" onClick={() => setConfirm({ kind: 'reset' })}>Reset account</button>
            </div>
            <p className="caption" style={{ margin: 0 }}>
              Deactivate, reactivate and reset each run as one MySQL transaction: the account in <code>users</code> and the
              record in <code>activity_logs</code> are saved together, or not at all.
            </p>
            <h3>Recent activity</h3>
            {selected.recentActivity.length === 0 ? <p className="caption">No activity yet.</p> : (
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {selected.recentActivity.map((a) => <li key={a.id} className="caption">{a.created_at} — {a.action}{a.details ? ` (${a.details})` : ''}</li>)}
              </ul>
            )}
          </div>
        ) : <div className="empty-state">Select a user to see details.</div>}
      </div>
      {confirm && (
        <ConfirmModal
          title={{ deactivate: 'Deactivate account?', reactivate: 'Reactivate account?', reset: 'Reset account?' }[confirm.kind]}
          message={{
            deactivate: `${selected.user.full_name} will no longer be able to log in.`,
            reactivate: `${selected.user.full_name} will be able to log in again.`,
            reset: `A temporary password will be created for ${selected.user.full_name}. They must change it after logging in.`,
          }[confirm.kind]}
          confirmLabel={{ deactivate: 'Deactivate', reactivate: 'Reactivate', reset: 'Reset' }[confirm.kind]}
          danger={confirm.kind !== 'reactivate'}
          onConfirm={runAction}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}
