// Admin dashboard: live numbers straight from MySQL.
import { query } from '../../config/db.js';

// GET /api/admin/dashboard
export async function getDashboard(_req, res) {
  const [[counts]] = await Promise.all([
    query(`
      SELECT
        (SELECT COUNT(*) FROM jeepney_routes)                                   AS routes,
        (SELECT COUNT(*) FROM jeepney_routes WHERE is_active = TRUE)            AS activeRoutes,
        (SELECT COUNT(*) FROM jeepney_routes WHERE vehicle_type = 'traditional') AS traditionalRoutes,
        (SELECT COUNT(*) FROM jeepney_routes WHERE vehicle_type = 'modern')     AS modernRoutes,
        (SELECT COUNT(*) FROM boarding_points)                                  AS boardingPoints,
        (SELECT COUNT(*) FROM boarding_points WHERE is_transfer_point = TRUE)   AS transferPoints,
        (SELECT COUNT(*) FROM landmarks)                                        AS landmarks,
        (SELECT COUNT(*) FROM landmark_aliases)                                 AS aliases,
        (SELECT COUNT(*) FROM users WHERE role = 'commuter')                    AS commuters,
        (SELECT COUNT(*) FROM users WHERE role = 'commuter' AND status = 'active')      AS activeCommuters,
        (SELECT COUNT(*) FROM users WHERE role = 'commuter' AND status = 'deactivated') AS deactivatedCommuters,
        (SELECT COUNT(*) FROM users WHERE role = 'commuter' AND created_at >= NOW() - INTERVAL 7 DAY) AS newCommutersThisWeek,
        (SELECT COUNT(*) FROM saved_routes)                                     AS savedRoutes,
        (SELECT COUNT(*) FROM activity_logs WHERE DATE(created_at) = CURDATE()) AS activityToday,
        (SELECT COUNT(*) FROM route_reports WHERE status = 'pending')           AS pendingReports
    `),
  ]);

  // Activity per day for the last 7 days (days with no activity show as 0).
  const perDayRows = await query(`
    SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
      FROM activity_logs
     WHERE created_at >= CURDATE() - INTERVAL 6 DAY
     GROUP BY day`);
  const perDay = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    perDay.push({ day: key, total: perDayRows.find((r) => r.day === key)?.total || 0 });
  }

  // Which route codes commuters save the most.
  const popularRows = await query(`
    SELECT route_codes, COUNT(*) AS saves
      FROM saved_routes GROUP BY route_codes ORDER BY saves DESC, route_codes LIMIT 5`);
  const types = new Map((await query('SELECT code, vehicle_type FROM jeepney_routes')).map((r) => [r.code, r.vehicle_type]));
  const popularCodes = popularRows.map((p) => ({
    ...p,
    legs: p.route_codes.split(' → ').map((code) => ({ code, type: types.get(code) || 'traditional' })),
  }));

  const recentActivity = await query(`
    SELECT l.id, l.action, l.details, l.created_at, u.full_name, u.role
      FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id
     ORDER BY l.created_at DESC, l.id DESC LIMIT 8`);

  const newestCommuters = await query(`
    SELECT id, full_name, mobile, created_at FROM users
     WHERE role = 'commuter' ORDER BY created_at DESC, id DESC LIMIT 5`);

  res.json({ counts, perDay, popularCodes, recentActivity, newestCommuters });
}
