// Route Search Management + Navigation Guidance Management (commuter).
import { query } from '../config/db.js';
import { findRoutes, haversineKm } from '../services/routeFinder.js';
import { resolvePlace, suggestPlaces, getPoint } from '../services/placeResolver.js';
import HttpError from '../utils/httpError.js';

// GET /api/places/suggest?q=ayal   -> autocomplete for the origin/destination boxes
export async function suggest(req, res) {
  res.json({ suggestions: await suggestPlaces(req.query.q) });
}

const POINT_COLUMNS = `bp.id, bp.name, bp.landmark_hint, bp.latitude, bp.longitude, bp.is_transfer_point,
  (SELECT GROUP_CONCAT(DISTINCT CONCAT(jr.code, ':', jr.vehicle_type) ORDER BY jr.code SEPARATOR ',')
     FROM route_stops rs JOIN jeepney_routes jr ON jr.id = rs.route_id AND jr.is_active = TRUE
    WHERE rs.boarding_point_id = bp.id) AS codes`; // e.g. "13C:traditional,62B:modern"

// GET /api/places/points  -> every boarding point (for picking a start on the map)
export async function listPoints(req, res) {
  res.json({ points: await query(`SELECT ${POINT_COLUMNS} FROM boarding_points bp ORDER BY bp.name`) });
}

// GET /api/places/nearest?lat=10.35&lng=123.91  -> the 5 closest boarding points to the user
export async function nearest(req, res) {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new HttpError(400, 'A valid location (lat, lng) is required.');
  }
  const here = { latitude: lat, longitude: lng };
  const points = await query(`SELECT ${POINT_COLUMNS} FROM boarding_points bp`);
  const ranked = points
    .map((p) => ({ ...p, distanceKm: Math.round(haversineKm(here, p) * 100) / 100 }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 5);
  res.json({ points: ranked, farAway: ranked[0]?.distanceKm > 15 });
}

async function pointFrom(idParam, textParam, label) {
  if (idParam) {
    const point = await getPoint(Number(idParam));
    if (point) return point;
  }
  if (textParam) {
    const match = await resolvePlace(textParam);
    if (match) return match.point;
  }
  throw new HttpError(404, `We couldn't find "${textParam || idParam}" (${label}). Try a nearby landmark.`);
}

// GET /api/search/routes?origin=USC TC&destination=Ayala   (or originId / destinationId)
export async function searchRoutes(req, res) {
  const { origin, destination, originId, destinationId } = req.query;
  if (!(origin || originId) || !(destination || destinationId)) {
    throw new HttpError(400, 'Please enter both an origin and a destination.');
  }
  const from = await pointFrom(originId, origin, 'origin');
  const to = await pointFrom(destinationId, destination, 'destination');
  if (from.id === to.id) throw new HttpError(400, 'Origin and destination are the same place.');

  const options = await findRoutes(from.id, to.id);
  res.json({ origin: from, destination: to, options });
}

// GET /api/jeepney-routes?q=17   -> search by jeepney code
export async function listJeepneyCodes(req, res) {
  const q = String(req.query.q || '').trim();
  const rows = await query(
    `SELECT r.id, r.code, r.name, r.vehicle_type, COUNT(s.id) AS stop_count
       FROM jeepney_routes r LEFT JOIN route_stops s ON s.route_id = r.id
      WHERE r.is_active = TRUE AND (? = '' OR r.code LIKE ? OR r.name LIKE ?)
      GROUP BY r.id ORDER BY r.code`,
    [q, `%${q}%`, `%${q}%`],
  );
  res.json({ routes: rows });
}

// GET /api/jeepney-routes/:code   -> route path and stops for one jeepney code
export async function getJeepneyCode(req, res) {
  const [route] = await query(
    'SELECT id, code, name, vehicle_type, path_description FROM jeepney_routes WHERE code = ? AND is_active = TRUE',
    [req.params.code],
  );
  if (!route) throw new HttpError(404, `No active route found for jeepney code ${req.params.code}.`);
  const stops = await query(
    `SELECT bp.id, bp.name, bp.landmark_hint, bp.street, bp.latitude, bp.longitude, bp.is_transfer_point, rs.stop_order
       FROM route_stops rs JOIN boarding_points bp ON bp.id = rs.boarding_point_id
      WHERE rs.route_id = ? ORDER BY rs.stop_order`,
    [route.id],
  );
  res.json({ route, stops });
}
