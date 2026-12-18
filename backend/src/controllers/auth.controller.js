// Account Management: register, log in, log out (commuter and admin).
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { signToken } from '../middleware/auth.js';
import { logActivity } from '../services/activityLog.js';
import HttpError from '../utils/httpError.js';
import { requireFields, isEmail, checkPassword, normalizePhMobile, cleanName } from '../utils/validate.js';

const publicUser = (u) => ({
  id: u.id,
  firstName: u.first_name,
  lastName: u.last_name,
  fullName: u.full_name,
  mobile: u.mobile,
  email: u.email,
  role: u.role,
  mustChangePassword: Boolean(u.must_change_password),
});

// POST /api/auth/register  (commuters only; admins are created by the seed script)
// body: { firstName, lastName, mobile, email, password, agreeTerms }
export async function register(req, res) {
  requireFields(req.body, ['firstName', 'lastName', 'mobile', 'email', 'password']);
  const firstName = cleanName(req.body.firstName, 'First name');
  const lastName = cleanName(req.body.lastName, 'Last name');
  const mobile = normalizePhMobile(req.body.mobile);
  const email = String(req.body.email).trim().toLowerCase();
  const { password, agreeTerms } = req.body;

  if (!mobile) throw new HttpError(400, 'Enter a valid PH mobile number, e.g. 0917 123 4567.');
  if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email address.');
  checkPassword(password);
  if (agreeTerms !== true) throw new HttpError(400, 'Please agree to the Terms and Privacy Policy.');

  const [taken] = await query('SELECT email, mobile FROM users WHERE email = ? OR mobile = ?', [email, mobile]);
  if (taken) {
    throw new HttpError(409, taken.email === email
      ? 'An account with this email already exists. Log in instead.'
      : 'This mobile number is already registered. Log in instead.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    `INSERT INTO users (first_name, last_name, mobile, email, password_hash, role, terms_accepted_at)
     VALUES (?, ?, ?, ?, ?, 'commuter', NOW())`,
    [firstName, lastName, mobile, email, passwordHash],
  );

  const [user] = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  await logActivity(req, 'REGISTER', { userId: user.id, entityType: 'user', entityId: user.id });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

// GET /api/auth/check?email=...&mobile=...  -> lets step 1 of sign-up warn early about taken details
export async function checkAvailability(req, res) {
  const email = String(req.query.email || '').trim().toLowerCase();
  const mobile = normalizePhMobile(req.query.mobile);
  const [emailRow] = email ? await query('SELECT id FROM users WHERE email = ?', [email]) : [];
  const [mobileRow] = mobile ? await query('SELECT id FROM users WHERE mobile = ?', [mobile]) : [];
  res.json({ emailTaken: Boolean(emailRow), mobileTaken: Boolean(mobileRow) });
}

// POST /api/auth/login   body: { email, password, portal: 'commuter' | 'admin' }
// "email" may also be a mobile number (09171234567), like ride-hailing apps.
export async function login(req, res) {
  requireFields(req.body, ['email', 'password']);
  const { email: identifier, password, portal = 'commuter' } = req.body;

  const mobile = normalizePhMobile(identifier);
  const [user] = mobile && !String(identifier).includes('@')
    ? await query('SELECT * FROM users WHERE mobile = ?', [mobile])
    : await query('SELECT * FROM users WHERE email = ?', [String(identifier).trim().toLowerCase()]);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new HttpError(401, 'Incorrect email/mobile number or password.');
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
