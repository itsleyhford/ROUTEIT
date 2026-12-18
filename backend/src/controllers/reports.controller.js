// Route issue reports, commuter side (Report a route problem → see status and admin reply).
import { query } from '../config/db.js';
import HttpError from '../utils/httpError.js';
import { toId } from '../utils/validate.js';
import { logActivity } from '../services/activityLog.js';

export const ISSUE_TYPES = {
  wrong_stop: 'Wrong stop or boarding point',
  wrong_code: 'Wrong jeepney code',
  route_changed: 'The route has changed',
  missing_stop: 'A stop is missing',
  other: 'Something else',
};

/** POST /api/reports  { routeId?, issueType, message, routeSummary? } */
export async function create(req, res) {
  const { issueType, message, routeSummary } = req.body;
  const routeId = req.body.routeId ? toId(req.body.routeId) : null;
  if (!ISSUE_TYPES[issueType]) throw new HttpError(400, 'Choose what kind of problem it is.');
  const text = String(message || '').trim();
  if (text.length < 10) throw new HttpError(400, 'Please describe the problem in at least 10 characters.');
  if (text.length > 1000) throw new HttpError(400, 'Please keep the description under 1000 characters.');
  if (routeId) {
    const [route] = await query('SELECT id FROM jeepney_routes WHERE id = ?', [routeId]);
    if (!route) throw new HttpError(404, 'That jeepney route no longer exists.');
  }
  const result = await query(
    'INSERT INTO route_reports (user_id, route_id, issue_type, route_summary, message) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, routeId, issueType, routeSummary ? String(routeSummary).slice(0, 200) : null, text],
  );
  await logActivity(req, 'REPORT_CREATE', { entityType: 'route_report', entityId: result.insertId, details: ISSUE_TYPES[issueType] });
  res.status(201).json({ id: result.insertId, message: 'Thanks! Your report was sent to the ROUTE IT team.' });
}

/** GET /api/reports/mine — the commuter's own reports, newest first. */
export async function listMine(req, res) {
  const reports = await query(
    `SELECT r.id, r.issue_type, r.route_summary, r.message, r.status, r.admin_reply, r.resolved_at, r.created_at,
            jr.code AS route_code, jr.vehicle_type
       FROM route_reports r LEFT JOIN jeepney_routes jr ON jr.id = r.route_id
      WHERE r.user_id = ? ORDER BY r.created_at DESC`,
    [req.user.id],
  );
  res.json({ reports, issueTypes: ISSUE_TYPES });
}

/** GET /api/notifications — latest 20 plus the unread count (for the bell in the navbar). */
export async function listNotifications(req, res) {
  const notifications = await query(
    'SELECT id, report_id, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    [req.user.id],
  );
  res.json({ notifications, unread: notifications.filter((n) => !n.is_read).length });
}

/** POST /api/notifications/read — mark all as read. */
export async function markNotificationsRead(req, res) {
  await query('UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE', [req.user.id]);
  res.json({ message: 'ok' });
}
