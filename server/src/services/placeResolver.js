// Turns what a commuter types ("Ayala", "USC TC", "Fuente Osmeña") into a
// boarding point in the database. Checks, in order:
//   1. boarding point names   2. landmark names   3. landmark aliases
// This is what lets the search box understand local place names commuters use.
import { query } from '../config/db.js';

const POINT_COLUMNS = 'bp.id, bp.name, bp.landmark_hint, bp.street, bp.barangay, bp.latitude, bp.longitude, bp.is_transfer_point';

/** All names a place can be called, each linked to its boarding point. */
async function loadPlaceNames() {
  return query(`
    SELECT bp.name AS label, bp.id AS point_id, 'boarding_point' AS source FROM boarding_points bp
    UNION ALL
    SELECT l.name, l.boarding_point_id, 'landmark' FROM landmarks l
    UNION ALL
    SELECT a.alias, l.boarding_point_id, 'alias'
      FROM landmark_aliases a JOIN landmarks l ON l.id = a.landmark_id
  `);
}

export async function getPoint(id) {
  const [point] = await query(`SELECT ${POINT_COLUMNS} FROM boarding_points bp WHERE bp.id = ?`, [id]);
  return point || null;
}

/** Suggestions for the search box (autocomplete). */
export async function suggestPlaces(text, limit = 8) {
  const q = String(text || '').trim();
  if (!q) return [];
  const rows = await query(
    `SELECT label, point_id, source FROM (
       SELECT bp.name AS label, bp.id AS point_id, 'boarding_point' AS source FROM boarding_points bp
       UNION ALL SELECT l.name, l.boarding_point_id, 'landmark' FROM landmarks l
       UNION ALL SELECT a.alias, l.boarding_point_id, 'alias'
         FROM landmark_aliases a JOIN landmarks l ON l.id = a.landmark_id
     ) names
     WHERE label LIKE ?
     ORDER BY (label LIKE ?) DESC, CHAR_LENGTH(label)
     LIMIT ?`,
    [`%${q}%`, `${q}%`, limit],
  );
  return rows;
}

/** Best single match for a typed place, or null. */
export async function resolvePlace(text) {
  const q = String(text || '').trim().toLowerCase();
  if (!q) return null;
  const names = await loadPlaceNames();

  const exact = names.find((n) => n.label.toLowerCase() === q);
  const partial = names
    .filter((n) => n.label.toLowerCase().includes(q) || q.includes(n.label.toLowerCase()))
    .sort((a, b) => b.label.length - a.label.length)[0];

  const match = exact || partial;
  if (!match) return null;
  return { matchedName: match.label, point: await getPoint(match.point_id) };
}
