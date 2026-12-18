// Authentication (who are you?) and authorization (are you allowed?).
// The frontend sends:  Authorization: Bearer <token>
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { query } from '../config/db.js';
import HttpError from '../utils/httpError.js';
import asyncHandler from '../utils/asyncHandler.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/** Requires a valid token from an active account. Sets req.user. */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Please log in first.');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  // Re-check the database so a deactivated account is locked out immediately.
  const [user] = await query(
    'SELECT id, full_name, email, role, status, must_change_password FROM users WHERE id = ?',
    [payload.sub],
  );
  if (!user || user.status !== 'active') throw new HttpError(401, 'This account is not active.');

  req.user = user;
  next();
});

/**
 * Use after requireAuth. After an admin resets an account, the user must set a new password
 * before using anything else (only /auth and /profile stay open so they can do that).
 */
export const requirePasswordChanged = (req, _res, next) => {
  if (req.user?.must_change_password) {
    const err = new HttpError(403, 'Please set a new password first.');
    err.code = 'PASSWORD_CHANGE_REQUIRED';
    return next(err);
  }
  next();
};

/** Use after requireAuth. Example: requireRole('admin') */
export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new HttpError(403, 'You do not have access to this page.'));
  }
  next();
};
