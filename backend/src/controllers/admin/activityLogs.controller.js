// User and Activity Management: activity logs filtered by date, action and user (admin),
// plus a CSV export of the same filtered list.
import { query } from '../../config/db.js';
import HttpError from '../../utils/httpError.js';
import { toId } from '../../utils/validate.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Builds the WHERE clause shared by the list and the CSV export. */
function buildFilter(q) {
  const { from = '', to = '', action = '', user = '' } = q;
  if ((from && !DATE.test(from)) || (to && !DATE.test(to))) throw new HttpError(400, 'Dates must be YYYY-MM-DD.');
  if (from && to && from > to) throw new HttpError(400, '"From" date must be on or before the "To" date.');
  const like = `%${String(user).trim()}%`;
  return {
    where: `WHERE (? = '' OR l.created_at >= ?)
              AND (? = '' OR l.created_at < DATE_ADD(?, INTERVAL 1 DAY))
              AND (? = '' OR l.action = ?)
              AND (? = '' OR u.full_name LIKE ? OR u.email LIKE ?)`,
    params: [from, from, to, to, action, action, String(user).trim(), like, like],
  };
}

const SELECT_LOGS = `SELECT l.id, l.action, l.entity_type, l.entity_id, l.details, l.ip_address, l.created_at, u.full_name, u.email, u.role
                       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id`;

// GET /api/admin/activity-logs?from=2026-12-01&to=2026-12-18&action=LOGIN&user=juan&page=1
export async function list(req, res) {
  const { where, params } = buildFilter(req.query);
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 25;

  const logs = await query(
    `${SELECT_LOGS} ${where} ORDER BY l.created_at DESC, l.id DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, (page - 1) * pageSize],
  );
  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id ${where}`, params);
  const actions = await query('SELECT DISTINCT action FROM activity_logs ORDER BY action');

  res.json({ logs, total, page, pageSize, actions: actions.map((a) => a.action) });
}

/** Wraps a value for CSV: quotes it and doubles any quotes inside (Excel-safe). */
function csvCell(value) {
  let v = value == null ? '' : String(value);
  if (/^[=+\-@]/.test(v)) v = `'${v}`; // stop Excel from running a cell as a formula
  return `"${v.replace(/"/g, '""')}"`;
}

// GET /api/admin/activity-logs/export?from=&to=&action=&user=  → downloads a .csv file
export async function exportCsv(req, res) {
  const { where, params } = buildFilter(req.query);
  const logs = await query(`${SELECT_LOGS} ${where} ORDER BY l.created_at DESC, l.id DESC LIMIT 10000`, params);
  const header = ['Date & time', 'User', 'Email', 'Role', 'Action', 'Entity', 'Entity ID', 'Details', 'IP address'];
  const rows = logs.map((l) => [l.created_at, l.full_name || 'Deleted user', l.email, l.role, l.action, l.entity_type, l.entity_id, l.details, l.ip_address]);
  const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n'); // BOM so Excel reads UTF-8
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="routeit-activity-logs-${stamp}.csv"`);
  res.send(csv);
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
