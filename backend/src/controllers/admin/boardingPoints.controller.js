// Route Data Management: boarding points pinned on the map (admin).
import { query } from '../../config/db.js';
import { logActivity } from '../../services/activityLog.js';
import HttpError from '../../utils/httpError.js';
import { requireFields, toId, toCoordinate } from '../../utils/validate.js';

// GET /api/admin/boarding-points?q=
export async function list(req, res) {
  const q = String(req.query.q || '').trim();
  const points = await query(
    `SELECT bp.*, COUNT(DISTINCT rs.route_id) AS route_count
       FROM boarding_points bp LEFT JOIN route_stops rs ON rs.boarding_point_id = bp.id
      WHERE (? = '' OR bp.name LIKE ? OR bp.landmark_hint LIKE ? OR bp.street LIKE ?)
      GROUP BY bp.id ORDER BY bp.name`,
    [q, `%${q}%`, `%${q}%`, `%${q}%`],
  );
  res.json({ boardingPoints: points });
}

// GET /api/admin/boarding-points/:id
export async function getOne(req, res) {
  const [point] = await query('SELECT * FROM boarding_points WHERE id = ?', [toId(req.params.id)]);
  if (!point) throw new HttpError(404, 'Boarding point not found.');
  res.json({ boardingPoint: point });
}

function readBody(body) {
  requireFields(body, ['name', 'latitude', 'longitude']);
  return [
    String(body.name).trim(),
    body.landmarkHint || null,
    body.street || null,
    body.barangay || null,
    toCoordinate(body.latitude, 'Latitude'),
    toCoordinate(body.longitude, 'Longitude'),
    Boolean(body.isTransferPoint),
  ];
}

// POST /api/admin/boarding-points
export async function create(req, res) {
  const values = readBody(req.body);
  const result = await query(
    `INSERT INTO boarding_points (name, landmark_hint, street, barangay, latitude, longitude, is_transfer_point)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    values,
  );
  await logActivity(req, 'BOARDING_POINT_CREATE', { entityType: 'boarding_point', entityId: result.insertId, details: values[0] });
  res.status(201).json({ id: result.insertId, message: 'Boarding point added.' });
}

// PUT /api/admin/boarding-points/:id
export async function update(req, res) {
  const id = toId(req.params.id);
  const values = readBody(req.body);
  const result = await query(
    `UPDATE boarding_points SET name = ?, landmark_hint = ?, street = ?, barangay = ?, latitude = ?, longitude = ?, is_transfer_point = ?
      WHERE id = ?`,
    [...values, id],
  );
  if (!result.affectedRows) throw new HttpError(404, 'Boarding point not found.');
  await logActivity(req, 'BOARDING_POINT_UPDATE', { entityType: 'boarding_point', entityId: id, details: values[0] });
  res.json({ message: 'Boarding point updated.' });
}

// DELETE /api/admin/boarding-points/:id  (blocked by the database if a route still uses it)
export async function remove(req, res) {
  const id = toId(req.params.id);
  const result = await query('DELETE FROM boarding_points WHERE id = ?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Boarding point not found.');
  await logActivity(req, 'BOARDING_POINT_DELETE', { entityType: 'boarding_point', entityId: id });
  res.json({ message: 'Boarding point deleted.' });
}
