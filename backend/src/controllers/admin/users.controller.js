// User and Activity Management: view, deactivate, reactivate or reset accounts (admin).
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query } from '../../config/db.js';
import withTransaction from '../../config/transaction.js';
import { logActivityTx } from '../../services/activityLog.js';
import HttpError from '../../utils/httpError.js';
import { toId } from '../../utils/validate.js';

const COLUMNS = 'id, first_name, last_name, full_name, mobile, email, role, status, last_login_at, terms_accepted_at, created_at';

// GET /api/admin/users?q=&status=&role=
export async function list(req, res) {
  const q = String(req.query.q || '').trim();
  const status = ['active', 'deactivated'].includes(req.query.status) ? req.query.status : '';
  const role = ['commuter', 'admin'].includes(req.query.role) ? req.query.role : '';
  const users = await query(
    `SELECT ${COLUMNS} FROM users
      WHERE (? = '' OR full_name LIKE ? OR email LIKE ? OR mobile LIKE ?) AND (? = '' OR status = ?) AND (? = '' OR role = ?)
      ORDER BY created_at DESC`,
    [q, `%${q}%`, `%${q}%`, `%${q.replace(/^0/, '')}%`, status, status, role, role],
  );
  res.json({ users });
}

// GET /api/admin/users/:id
export async function getOne(req, res) {
  const id = toId(req.params.id);
  const [user] = await query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id]);
  if (!user) throw new HttpError(404, 'User not found.');
  const [{ savedCount }] = await query('SELECT COUNT(*) AS savedCount FROM saved_routes WHERE user_id = ?', [id]);
  const recentActivity = await query(
    'SELECT id, action, details, created_at FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
    [id],
  );
  res.json({ user, savedCount, recentActivity });
}

// ===================================================================
// TRANSACTION (rubric): an Administrator acts on a Commuter's account.
// Two actors interact: the admin changes the account, and the commuter is
// locked out (or let back in) on their very next request.
// One MySQL transaction touches two tables:
//   1. UPDATE users          (the commuter's account)
//   2. INSERT activity_logs  (who did it, to whom, and when)
// Both are saved together with COMMIT, or neither is saved (ROLLBACK).
// ===================================================================

// PATCH /api/admin/users/:id/status   body: { status: 'active' | 'deactivated' }
export async function setStatus(req, res) {
  const id = toId(req.params.id);
  const { status } = req.body;
  if (!['active', 'deactivated'].includes(status)) throw new HttpError(400, 'Status must be active or deactivated.');
  if (id === req.user.id) throw new HttpError(400, 'You cannot deactivate your own account.');

  await withTransaction(async (conn) => {
    const [[target]] = await conn.query('SELECT full_name, email FROM users WHERE id = ? FOR UPDATE', [id]);
    if (!target) throw new HttpError(404, 'User not found.');
    await conn.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    await logActivityTx(conn, req, status === 'active' ? 'ACCOUNT_REACTIVATE' : 'ACCOUNT_DEACTIVATE', {
      entityType: 'user', entityId: id, details: `${target.full_name} (${target.email})`,
    });
  });
  res.json({ message: status === 'active' ? 'Account reactivated.' : 'Account deactivated.' });
}

// POST /api/admin/users/:id/reset
// "Reset account" = set a temporary password that the user must change on next login.
export async function resetAccount(req, res) {
  const id = toId(req.params.id);
  const temporaryPassword = `Route-${crypto.randomBytes(4).toString('hex')}`;
  const hash = await bcrypt.hash(temporaryPassword, 10);
  await withTransaction(async (conn) => {
    const [[target]] = await conn.query('SELECT full_name, email FROM users WHERE id = ? FOR UPDATE', [id]);
    if (!target) throw new HttpError(404, 'User not found.');
    await conn.query(
      "UPDATE users SET password_hash = ?, must_change_password = TRUE, status = 'active' WHERE id = ?",
      [hash, id],
    );
    await logActivityTx(conn, req, 'ACCOUNT_RESET', { entityType: 'user', entityId: id, details: `${target.full_name} (${target.email})` });
  });
  // Shown once to the admin, who gives it to the user. It is never stored in plain text.
  res.json({ message: 'Account reset.', temporaryPassword });
}
