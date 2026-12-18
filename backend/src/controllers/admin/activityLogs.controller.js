// User and Activity Management: activity logs filtered by date range (admin).
import { query } from '../../config/db.js';
import HttpError from '../../utils/httpError.js';
import { toId } from '../../utils/validate.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/admin/activity-logs?from=2026-12-01&to=2026-12-18&action=LOGIN&page=1
export async function list(req, res) {
  const { from = '', to = '', action = '' } = req.query;
  if ((from && !DATE.test(from)) || (to && !DATE.test(to))) throw new HttpError(400, 'Dates must be YYYY-MM-DD.');
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 25;

  const where = `WHERE (? = '' OR l.created_at >= ?)
                   AND (? = '' OR l.created_at < DATE_ADD(?, INTERVAL 1 DAY))
                   AND (? = '' OR l.action = ?)`;
  const params = [from, from, to, to, action, action];

  const logs = await query(
    `SELECT l.id, l.action, l.entity_type, l.entity_id, l.details, l.created_at, u.full_name, u.email, u.role
       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id
       ${where} ORDER BY l.created_at DESC, l.id DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, (page - 1) * pageSize],
  );
  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM activity_logs l ${where}`, params);
  const actions = await query('SELECT DISTINCT action FROM activity_logs ORDER BY action');

  res.json({ logs, total, page, pageSize, actions: actions.map((a) => a.action) });
}

// GET /api/admin/activity-logs/:id
export async function getOne(req, res) {
  const [log] = await query(
    `SELECT l.*, u.full_name, u.email, u.role
       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id WHERE l.id = ?`,
    [toId(req.params.id)],
  );
  if (!log) throw new HttpError(404, 'Log not found.');
  res.json({ log });
}
