// Saved Routes Management (commuter): save, view, open, remove.
import { query } from '../config/db.js';
import withTransaction from '../config/transaction.js';
import { logActivity, logActivityTx } from '../services/activityLog.js';
import HttpError from '../utils/httpError.js';
import { requireFields, toId } from '../utils/validate.js';

const parse = (row) => ({
  id: row.id,
  label: row.label,
  routeCodes: row.route_codes,
  origin: { id: row.origin_point_id, name: row.origin_name },
  destination: { id: row.destination_point_id, name: row.destination_name },
  option: typeof row.option_json === 'string' ? JSON.parse(row.option_json) : row.option_json,
  createdAt: row.created_at,
});

const SELECT = `
  SELECT s.*, o.name AS origin_name, d.name AS destination_name
    FROM saved_routes s
    JOIN boarding_points o ON o.id = s.origin_point_id
    JOIN boarding_points d ON d.id = s.destination_point_id`;

// GET /api/saved-routes
export async function list(req, res) {
  const rows = await query(`${SELECT} WHERE s.user_id = ? ORDER BY s.created_at DESC`, [req.user.id]);
  res.json({ savedRoutes: rows.map(parse) });
}

// GET /api/saved-routes/:id
export async function getOne(req, res) {
  const [row] = await query(`${SELECT} WHERE s.id = ? AND s.user_id = ?`, [toId(req.params.id), req.user.id]);
  if (!row) throw new HttpError(404, 'Saved route not found.');
  res.json({ savedRoute: parse(row) });
}

/** Optional name like "Home to school": trimmed, max 120 characters, empty = no name. */
function cleanLabel(value) {
  const label = String(value ?? '').trim();
  if (label.length > 120) throw new HttpError(400, 'Please keep the name under 120 characters.');
  return label || null;
}

// POST /api/saved-routes   body: { originId, destinationId, option, label? }
export async function create(req, res) {
  requireFields(req.body, ['originId', 'destinationId', 'option']);
  const { originId, destinationId, option } = req.body;
  const label = cleanLabel(req.body.label);
  if (!option.legs?.length) throw new HttpError(400, 'The route option is missing its legs.');

  // Saved route + activity log are written in one transaction (two tables).
  const insertId = await withTransaction(async (conn) => {
    const [result] = await conn.query(
      `INSERT INTO saved_routes (user_id, label, origin_point_id, destination_point_id, route_codes, option_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, label || null, toId(originId, 'originId'), toId(destinationId, 'destinationId'), option.routeCodes, JSON.stringify(option)],
    );
    await logActivityTx(conn, req, 'SAVED_ROUTE_CREATE', { entityType: 'saved_route', entityId: result.insertId, details: option.routeCodes });
    return result.insertId;
  });
  res.status(201).json({ id: insertId, message: 'Route saved.' });
}

// DELETE /api/saved-routes/:id   (the frontend shows a confirmation first)
export async function remove(req, res) {
  const id = toId(req.params.id);
  const result = await query('DELETE FROM saved_routes WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Saved route not found.');
  await logActivity(req, 'SAVED_ROUTE_DELETE', { entityType: 'saved_route', entityId: id });
  res.json({ message: 'Route removed.' });
}

// PATCH /api/saved-routes/:id   body: { label }  -> rename (or clear the name of) a saved route
export async function rename(req, res) {
  const id = toId(req.params.id);
  const label = cleanLabel(req.body.label);
  const result = await query('UPDATE saved_routes SET label = ? WHERE id = ? AND user_id = ?', [label, id, req.user.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Saved route not found.');
  await logActivity(req, 'SAVED_ROUTE_RENAME', { entityType: 'saved_route', entityId: id, details: label || '(name removed)' });
  res.json({ message: label ? 'Route renamed.' : 'Name removed.', label });
}
