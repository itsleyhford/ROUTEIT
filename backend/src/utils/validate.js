// Small input-validation helpers. Each returns the cleaned value or throws a 400.
import HttpError from './httpError.js';

export function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}`, { missing });
  }
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));
}

export function checkPassword(password) {
  const p = String(password);
  if (p.length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p)) {
    throw new HttpError(400, 'Password must be at least 8 characters with at least one letter and one number.');
  }
}

/**
 * Philippine mobile number -> "+639XXXXXXXXX", or null if invalid.
 * Accepts 09171234567, 9171234567, 639171234567, +63 917 123 4567.
 */
export function normalizePhMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('63')) local = local.slice(2);
  else if (local.startsWith('0')) local = local.slice(1);
  return /^9\d{9}$/.test(local) ? `+63${local}` : null;
}

export function cleanName(value, label) {
  const name = String(value || '').trim().replace(/\s+/g, ' ');
  if (!name) throw new HttpError(400, `${label} is required.`);
  if (name.length > 60 || !/^[\p{L} .'-]+$/u.test(name)) throw new HttpError(400, `${label} can only have letters, spaces, dots, apostrophes and hyphens.`);
  return name;
}

export function toId(value, name = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, `Invalid ${name}.`);
  return id;
}

export function toCoordinate(value, name) {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new HttpError(400, `${name} must be a number.`);
  return n;
}
