// Route ratings, commuter side: rate a jeepney route 1–5 stars with an optional comment.
import { query } from '../config/db.js';
import HttpError from '../utils/httpError.js';
import { toId } from '../utils/validate.js';
import { logActivity } from '../services/activityLog.js';

/** GET /api/jeepney-routes/:id/ratings — average, star counts, my rating, latest comments. */
export async function summary(req, res) {
  const routeId = toId(req.params.id);
  const [stats] = await query(
    `SELECT COUNT(*) AS count, ROUND(AVG(rating), 1) AS average,
            SUM(rating = 5) AS s5, SUM(rating = 4) AS s4, SUM(rating = 3) AS s3, SUM(rating = 2) AS s2, SUM(rating = 1) AS s1
       FROM route_ratings WHERE route_id = ?`,
    [routeId],
  );
  const [mine] = await query('SELECT rating, comment FROM route_ratings WHERE route_id = ? AND user_id = ?', [routeId, req.user.id]);
  const recent = await query(
    `SELECT r.rating, r.comment, r.updated_at, u.first_name
       FROM route_ratings r JOIN users u ON u.id = r.user_id
      WHERE r.route_id = ? AND r.comment IS NOT NULL ORDER BY r.updated_at DESC LIMIT 5`,
    [routeId],
  );
  res.json({
    count: Number(stats.count),
    average: stats.average === null ? null : Number(stats.average),
    stars: [5, 4, 3, 2, 1].map((n) => ({ stars: n, count: Number(stats[`s${n}`] || 0) })),
    mine: mine || null,
    recent,
  });
}

/** PUT /api/jeepney-routes/:id/rating  { rating: 1-5, comment? } — saves or updates my rating. */
export async function save(req, res) {
  const routeId = toId(req.params.id);
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Choose from 1 to 5 stars.');
  const comment = String(req.body.comment || '').trim();
  if (comment.length > 500) throw new HttpError(400, 'Please keep your comment under 500 characters.');
  const [route] = await query('SELECT code FROM jeepney_routes WHERE id = ?', [routeId]);
  if (!route) throw new HttpError(404, 'Jeepney route not found.');

  // One rating per commuter per route: insert, or update it if it already exists.
  await query(
    `INSERT INTO route_ratings (user_id, route_id, rating, comment) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)`,
    [req.user.id, routeId, rating, comment || null],
  );
  await logActivity(req, 'RATING_SAVE', { entityType: 'route', entityId: routeId, details: `${route.code}: ${rating} star(s)` });
  res.json({ message: 'Thanks for rating this route!' });
}
