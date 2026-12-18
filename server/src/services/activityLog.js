// Writes one row to activity_logs. Used by every module that changes data,
// so the admin can review who did what and when (FDD: User and Activity Management).
import { query } from '../config/db.js';

export async function logActivity(req, action, { userId, entityType = null, entityId = null, details = null } = {}) {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId ?? req.user?.id ?? null, action, entityType, entityId, details, req.ip || null],
    );
  } catch (err) {
    // A failed log must never break the user's request.
    console.error('[activityLog] could not write log:', err.message);
  }
}
