// Account Management: register, log in, log out (commuter and admin).
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { signToken } from '../middleware/auth.js';
import { logActivity } from '../services/activityLog.js';
import HttpError from '../utils/httpError.js';
import { requireFields, isEmail, checkPassword } from '../utils/validate.js';

const publicUser = (u) => ({
  id: u.id,
  fullName: u.full_name,
  email: u.email,
  role: u.role,
  mustChangePassword: Boolean(u.must_change_password),
});

// POST /api/auth/register  (commuters only; admins are created by another admin or the seed script)
export async function register(req, res) {
  requireFields(req.body, ['fullName', 'email', 'password']);
  const { fullName, email, password } = req.body;
  if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email address.');
  checkPassword(password);

  const [existing] = await query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) throw new HttpError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'commuter')",
    [fullName.trim(), email.trim().toLowerCase(), passwordHash],
  );

  const [user] = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  await logActivity(req, 'REGISTER', { userId: user.id, entityType: 'user', entityId: user.id });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

// POST /api/auth/login   body: { email, password, portal: 'commuter' | 'admin' }
export async function login(req, res) {
  requireFields(req.body, ['email', 'password']);
  const { email, password, portal = 'commuter' } = req.body;

  const [user] = await query('SELECT * FROM users WHERE email = ?', [String(email).trim().toLowerCase()]);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new HttpError(401, 'Incorrect email or password.');
  if (user.status !== 'active') throw new HttpError(403, 'This account has been deactivated. Please contact the administrator.');
  if (portal === 'admin' && user.role !== 'admin') throw new HttpError(403, 'This account is not an administrator account.');

  await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
  await logActivity(req, 'LOGIN', { userId: user.id, entityType: 'user', entityId: user.id, details: `${portal} portal` });
  res.json({ token: signToken(user), user: publicUser(user) });
}

// POST /api/auth/logout  (the token is deleted by the frontend; this records the log)
export async function logout(req, res) {
  await logActivity(req, 'LOGOUT', { entityType: 'user', entityId: req.user.id });
  res.json({ message: 'Logged out.' });
}

// GET /api/auth/me
export async function me(req, res) {
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: publicUser(user) });
}

export { publicUser };
