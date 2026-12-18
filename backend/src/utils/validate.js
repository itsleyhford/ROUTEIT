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
  if (String(password).length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.');
  }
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
