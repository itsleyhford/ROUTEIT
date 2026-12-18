// Account Management: view and update profile (both commuter and admin).
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { logActivity } from '../services/activityLog.js';
import HttpError from '../utils/httpError.js';
import { isEmail, checkPassword } from '../utils/validate.js';
import { publicUser } from './auth.controller.js';

// GET /api/profile
export async function getProfile(req, res) {
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const [{ savedCount }] = await query('SELECT COUNT(*) AS savedCount FROM saved_routes WHERE user_id = ?', [req.user.id]);
  res.json({ user: { ...publicUser(user), createdAt: user.created_at }, savedCount });
}

// PUT /api/profile   body: { fullName?, email?, currentPassword?, newPassword? }
export async function updateProfile(req, res) {
  const { fullName, email, currentPassword, newPassword } = req.body;
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);

  const updates = {};
  if (fullName !== undefined) {
    if (!String(fullName).trim()) throw new HttpError(400, 'Name cannot be empty.');
    updates.full_name = String(fullName).trim();
  }
  if (email !== undefined) {
    if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email address.');
    updates.email = String(email).trim().toLowerCase();
  }
  if (newPassword) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password_hash))) {
      throw new HttpError(400, 'Your current password is incorrect.');
    }
    checkPassword(newPassword);
    updates.password_hash = await bcrypt.hash(newPassword, 10);
    updates.must_change_password = false;
  }

  const columns = Object.keys(updates);
  if (!columns.length) throw new HttpError(400, 'Nothing to update.');

  await query(
    `UPDATE users SET ${columns.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
    [...columns.map((c) => updates[c]), req.user.id],
  );
  await logActivity(req, 'PROFILE_UPDATE', { entityType: 'user', entityId: req.user.id, details: columns.filter((c) => c !== 'password_hash').concat(newPassword ? ['password'] : []).join(', ') });

  const [fresh] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: publicUser(fresh) });
}
