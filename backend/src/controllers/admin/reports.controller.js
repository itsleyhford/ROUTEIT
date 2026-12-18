// Route issue reports, admin side: review what commuters reported and resolve it.
import { query } from '../../config/db.js';
import withTransaction from '../../config/transaction.js';
import HttpError from '../../utils/httpError.js';
import { toId } from '../../utils/validate.js';
import { logActivityTx } from '../../services/activityLog.js';
import { ISSUE_TYPES } from '../reports.controller.js';

const SELECT_REPORTS = `
  SELECT r.*, jr.code AS route_code, jr.name AS route_name, jr.vehicle_type,
         u.full_name AS reporter_name, u.email AS reporter_email,
         a.full_name AS resolved_by_name
    FROM route_reports r
    JOIN users u ON u.id = r.user_id
    LEFT JOIN jeepney_routes jr ON jr.id = r.route_id
    LEFT JOIN users a ON a.id = r.resolved_by`;

/** GET /api/admin/reports?status=pending */
export async function list(req, res) {
  const status = ['pending', 'resolved', 'dismissed'].includes(req.query.status) ? req.query.status : null;
  const reports = await query(
    `${SELECT_REPORTS} WHERE (? IS NULL OR r.status = ?) ORDER BY r.status = 'pending' DESC, r.created_at DESC`,
    [status, status],
  );
  const [counts] = await query(
    `SELECT SUM(status = 'pending') AS pending, SUM(status = 'resolved') AS resolved, SUM(status = 'dismissed') AS dismissed FROM route_reports`,
  );
  res.json({ reports, issueTypes: ISSUE_TYPES, counts: { pending: Number(counts.pending || 0), resolved: Number(counts.resolved || 0), dismissed: Number(counts.dismissed || 0) } });
}

/**
 * PATCH /api/admin/reports/:id  { status: 'resolved' | 'dismissed', reply }
 *
 * TRANSACTION across 3 tables (2 actors: the commuter who reported, the admin who resolves):
 *   1. lock the report row (SELECT ... FOR UPDATE) so two admins can't handle it at once
 *   2. UPDATE route_reports  -> status, admin reply, who resolved it and when
 *   3. INSERT notifications  -> the commuter sees the admin's reply
 *   4. INSERT activity_logs  -> audit trail
 * COMMIT if all succeed, ROLLBACK if any fails.
 */
export async function resolve(req, res) {
  const id = toId(req.params.id);
  const { status } = req.body;
  const reply = String(req.body.reply || '').trim();
  if (!['resolved', 'dismissed'].includes(status)) throw new HttpError(400, 'Status must be resolved or dismissed.');
  if (reply.length < 5) throw new HttpError(400, 'Write a short reply to the commuter (at least 5 characters).');

  await withTransaction(async (conn) => {
    const [[report]] = await conn.query(
      `SELECT r.id, r.user_id, r.status, jr.code AS route_code
         FROM route_reports r LEFT JOIN jeepney_routes jr ON jr.id = r.route_id
        WHERE r.id = ? FOR UPDATE`,
      [id],
    );
    if (!report) throw new HttpError(404, 'Report not found.');
    if (report.status !== 'pending') throw new HttpError(409, 'This report was already handled.');

    await conn.query(
      'UPDATE route_reports SET status = ?, admin_reply = ?, resolved_by = ?, resolved_at = NOW() WHERE id = ?',
      [status, reply, req.user.id, id],
    );
    const about = report.route_code ? `about ${report.route_code} ` : '';
    await conn.query(
      'INSERT INTO notifications (user_id, report_id, message) VALUES (?, ?, ?)',
      [report.user_id, id, `Your report ${about}was ${status}: ${reply}`.slice(0, 500)],
    );
    await logActivityTx(conn, req, status === 'resolved' ? 'REPORT_RESOLVE' : 'REPORT_DISMISS', {
      entityType: 'route_report', entityId: id, details: reply.slice(0, 200),
    });
  });
  res.json({ message: status === 'resolved' ? 'Report resolved. The commuter was notified.' : 'Report dismissed. The commuter was notified.' });
}
