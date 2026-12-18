// Bell in the navbar. Shows replies from admins (e.g. "Your report about 17B was resolved").
// Opening it marks everything as read.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function NotificationBell() {
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  const load = () => api.get('/notifications').then(setData).catch(() => {});
  useEffect(() => {
    load();
    const t = setInterval(load, 30000); // check for new replies every 30 seconds
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && data.unread > 0) {
      await api.post('/notifications/read').catch(() => {});
      setData((d) => ({ notifications: d.notifications, unread: 0 }));
    }
  }

  return (
    <div className="bell" ref={box}>
      <button type="button" className="bell-btn" onClick={toggle} aria-label={`Notifications${data.unread ? `, ${data.unread} new` : ''}`} aria-expanded={open}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1Z" /></svg>
        {data.unread > 0 && <span className="bell-count">{data.unread}</span>}
      </button>
      {open && (
        <div className="bell-menu" role="menu">
          <div className="bell-head"><strong>Notifications</strong><Link to="/reports" onClick={() => setOpen(false)} className="caption">My reports</Link></div>
          {data.notifications.length === 0 && <p className="caption" style={{ padding: '12px 16px', margin: 0 }}>No notifications yet.</p>}
          {data.notifications.map((n) => (
            <Link key={n.id} to="/reports" onClick={() => setOpen(false)} className={`bell-item ${n.is_read ? '' : 'unread'}`}>
              <span>{n.message}</span>
              <span className="caption">{new Date(n.created_at.replace(' ', 'T')).toLocaleString()}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
