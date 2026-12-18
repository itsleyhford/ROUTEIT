// Route ratings, admin side: average rating per route and the latest comments.
import { query } from '../../config/db.js';

/** GET /api/admin/ratings */
export async function list(req, res) {
  const routes = await query(
    `SELECT jr.id, jr.code, jr.name, jr.vehicle_type,
            COUNT(rr.id) AS count, ROUND(AVG(rr.rating), 1) AS average,
            SUM(rr.rating = 5) AS s5, SUM(rr.rating = 4) AS s4, SUM(rr.rating = 3) AS s3, SUM(rr.rating = 2) AS s2, SUM(rr.rating = 1) AS s1
       FROM jeepney_routes jr LEFT JOIN route_ratings rr ON rr.route_id = jr.id
      GROUP BY jr.id
      ORDER BY AVG(rr.rating) IS NULL, AVG(rr.rating) DESC, COUNT(rr.id) DESC, jr.code`,
  );
  const comments = await query(
    `SELECT rr.id, rr.rating, rr.comment, rr.updated_at, jr.code, jr.vehicle_type, u.full_name
       FROM route_ratings rr
       JOIN jeepney_routes jr ON jr.id = rr.route_id
       JOIN users u ON u.id = rr.user_id
      WHERE rr.comment IS NOT NULL
      ORDER BY rr.updated_at DESC LIMIT 20`,
  );
  const [overall] = await query('SELECT COUNT(*) AS count, ROUND(AVG(rating), 1) AS average FROM route_ratings');
  res.json({
    routes: routes.map((r) => ({
      ...r,
      count: Number(r.count),
      average: r.average === null ? null : Number(r.average),
      stars: [5, 4, 3, 2, 1].map((n) => Number(r[`s${n}`] || 0)),
    })),
    comments,
    overall: { count: Number(overall.count), average: overall.average === null ? null : Number(overall.average) },
  });
}
