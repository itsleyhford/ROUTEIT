// Writes one row to activity_logs. Used by every module that changes data,
// so the admin can review who did what and when (FDD: User and Activity Management).
import { query } from '../config/db.js';

const INSERT_LOG = `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address)
                    VALUES (?, ?, ?, ?, ?, ?)`;

const logValues = (req, action, { userId, entityType = null, entityId = null, details = null }) =>
  [userId ?? req.user?.id ?? null, action, entityType, entityId, details, req.ip || null];

/** Writes a log on its own. A failed log never breaks the user's request. */
export async function logActivity(req, action, options = {}) {
  try {
    await query(INSERT_LOG, logValues(req, action, options));
  } catch (err) {
    console.error('[activityLog] could not write log:', err.message);
  }
}

/**
 * Writes a log INSIDE a MySQL transaction, using the transaction's connection.
 * If the log fails, the whole transaction is rolled back with it.
 */
export async function logActivityTx(conn, req, action, options = {}) {
  await conn.query(INSERT_LOG, logValues(req, action, options));
}
