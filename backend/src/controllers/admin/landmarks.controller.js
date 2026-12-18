// Route Data Management: landmark names and aliases that route search uses
// to recognize places commuters type (admin).
import pool, { query } from '../../config/db.js';
import { logActivity } from '../../services/activityLog.js';
import HttpError from '../../utils/httpError.js';
import { requireFields, toId } from '../../utils/validate.js';

// GET /api/admin/landmarks?q=
export async function list(req, res) {
  const q = String(req.query.q || '').trim();
  const rows = await query(
    `SELECT l.id, l.name, l.description, l.boarding_point_id, bp.name AS boarding_point_name,
            GROUP_CONCAT(a.alias ORDER BY a.alias SEPARATOR '||') AS aliases
       FROM landmarks l
       JOIN boarding_points bp ON bp.id = l.boarding_point_id
       LEFT JOIN landmark_aliases a ON a.landmark_id = l.id
      WHERE (? = '' OR l.name LIKE ? OR a.alias LIKE ?)
      GROUP BY l.id ORDER BY l.name`,
    [q, `%${q}%`, `%${q}%`],
  );
  res.json({ landmarks: rows.map((r) => ({ ...r, aliases: r.aliases ? r.aliases.split('||') : [] })) });
}

function readBody(body) {
  requireFields(body, ['name', 'boardingPointId']);
  const aliases = (Array.isArray(body.aliases) ? body.aliases : String(body.aliases || '').split(','))
    .map((a) => String(a).trim())
    .filter(Boolean);
  return {
    name: String(body.name).trim(),
    boardingPointId: toId(body.boardingPointId, 'boarding point'),
    description: body.description || null,
    aliases: [...new Set(aliases)],
  };
}

async function save(req, res, id) {
  const data = readBody(req.body);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let landmarkId = id;
    if (id) {
      const [r] = await conn.query('UPDATE landmarks SET name = ?, boarding_point_id = ?, description = ? WHERE id = ?', [data.name, data.boardingPointId, data.description, id]);
      if (!r.affectedRows) throw new HttpError(404, 'Landmark not found.');
      await conn.query('DELETE FROM landmark_aliases WHERE landmark_id = ?', [id]);
    } else {
      const [r] = await conn.query('INSERT INTO landmarks (name, boarding_point_id, description) VALUES (?, ?, ?)', [data.name, data.boardingPointId, data.description]);
      landmarkId = r.insertId;
    }
    if (data.aliases.length) {
      await conn.query('INSERT INTO landmark_aliases (landmark_id, alias) VALUES ?', [data.aliases.map((a) => [landmarkId, a])]);
    }
    await conn.commit();
    await logActivity(req, id ? 'LANDMARK_UPDATE' : 'LANDMARK_CREATE', { entityType: 'landmark', entityId: landmarkId, details: data.name });
    res.status(id ? 200 : 201).json({ id: landmarkId, message: id ? 'Landmark updated.' : 'Landmark added.' });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// POST /api/admin/landmarks   body: { name, boardingPointId, description?, aliases: ["Ayala", "Ayala Mall"] }
export const create = (req, res) => save(req, res, null);
// PUT /api/admin/landmarks/:id
export const update = (req, res) => save(req, res, toId(req.params.id));

// DELETE /api/admin/landmarks/:id
export async function remove(req, res) {
  const id = toId(req.params.id);
  const result = await query('DELETE FROM landmarks WHERE id = ?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Landmark not found.');
  await logActivity(req, 'LANDMARK_DELETE', { entityType: 'landmark', entityId: id });
  res.json({ message: 'Landmark deleted.' });
}
