// Route Data Management: jeepney routes (admin).
// Add a route by entering the jeepney code, route path and stops; update; delete.
import pool, { query } from '../../config/db.js';
import { logActivity } from '../../services/activityLog.js';
import HttpError from '../../utils/httpError.js';
import { requireFields, toId } from '../../utils/validate.js';

const VEHICLE_TYPES = ['traditional', 'modern'];

// GET /api/admin/routes?q=&type=
export async function list(req, res) {
  const q = String(req.query.q || '').trim();
  const type = VEHICLE_TYPES.includes(req.query.type) ? req.query.type : '';
  const routes = await query(
    `SELECT r.id, r.code, r.name, r.vehicle_type, r.is_active, r.updated_at, COUNT(s.id) AS stop_count
       FROM jeepney_routes r LEFT JOIN route_stops s ON s.route_id = r.id
      WHERE (? = '' OR r.code LIKE ? OR r.name LIKE ?) AND (? = '' OR r.vehicle_type = ?)
      GROUP BY r.id ORDER BY r.code`,
    [q, `%${q}%`, `%${q}%`, type, type],
  );
  res.json({ routes });
}

// GET /api/admin/routes/:id
export async function getOne(req, res) {
  const id = toId(req.params.id);
  const [route] = await query('SELECT * FROM jeepney_routes WHERE id = ?', [id]);
  if (!route) throw new HttpError(404, 'Route not found.');
  const stops = await query(
    `SELECT rs.stop_order, bp.id, bp.name, bp.landmark_hint, bp.latitude, bp.longitude
       FROM route_stops rs JOIN boarding_points bp ON bp.id = rs.boarding_point_id
      WHERE rs.route_id = ? ORDER BY rs.stop_order`,
    [id],
  );
  res.json({ route, stops });
}

function readBody(body) {
  requireFields(body, ['code', 'name', 'vehicleType']);
  const stopIds = Array.isArray(body.stopIds) ? body.stopIds.map((s) => toId(s, 'stop')) : [];
  if (stopIds.length < 2) throw new HttpError(400, 'A route needs at least 2 stops.');
  if (!VEHICLE_TYPES.includes(body.vehicleType)) throw new HttpError(400, 'Vehicle type must be traditional or modern.');
  return {
    code: String(body.code).trim().toUpperCase(),
    name: String(body.name).trim(),
    vehicleType: body.vehicleType,
    pathDescription: body.pathDescription ? String(body.pathDescription).trim() : null,
    isActive: body.isActive === undefined ? true : Boolean(body.isActive),
    stopIds,
  };
}

/** Replaces all stops of a route inside the given transaction connection. */
async function saveStops(conn, routeId, stopIds) {
  await conn.query('DELETE FROM route_stops WHERE route_id = ?', [routeId]);
  const values = stopIds.map((pointId, i) => [routeId, pointId, i + 1]);
  await conn.query('INSERT INTO route_stops (route_id, boarding_point_id, stop_order) VALUES ?', [values]);
}

// POST /api/admin/routes
export async function create(req, res) {
  const data = readBody(req.body);
  const conn = await pool.getConnection();
  try {
    // A transaction makes the route and its stops save together, or not at all.
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO jeepney_routes (code, name, vehicle_type, path_description, is_active, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.code, data.name, data.vehicleType, data.pathDescription, data.isActive, req.user.id],
    );
    await saveStops(conn, result.insertId, data.stopIds);
    await conn.commit();
    await logActivity(req, 'ROUTE_CREATE', { entityType: 'route', entityId: result.insertId, details: data.code });
    res.status(201).json({ id: result.insertId, message: `Route ${data.code} added.` });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// PUT /api/admin/routes/:id
export async function update(req, res) {
  const id = toId(req.params.id);
  const data = readBody(req.body);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `UPDATE jeepney_routes SET code = ?, name = ?, vehicle_type = ?, path_description = ?, is_active = ? WHERE id = ?`,
      [data.code, data.name, data.vehicleType, data.pathDescription, data.isActive, id],
    );
    if (!result.affectedRows) throw new HttpError(404, 'Route not found.');
    await saveStops(conn, id, data.stopIds);
    await conn.commit();
    await logActivity(req, 'ROUTE_UPDATE', { entityType: 'route', entityId: id, details: data.code });
    res.json({ message: `Route ${data.code} updated.` });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// DELETE /api/admin/routes/:id
export async function remove(req, res) {
  const id = toId(req.params.id);
  const [route] = await query('SELECT code FROM jeepney_routes WHERE id = ?', [id]);
  if (!route) throw new HttpError(404, 'Route not found.');
  await query('DELETE FROM jeepney_routes WHERE id = ?', [id]); // stops are removed by ON DELETE CASCADE
  await logActivity(req, 'ROUTE_DELETE', { entityType: 'route', entityId: id, details: route.code });
  res.json({ message: `Route ${route.code} deleted.` });
}
