// Last middleware in the chain: every error ends up here and is returned as JSON.
import HttpError from '../utils/httpError.js';

export function notFound(req, _res, next) {
  next(new HttpError(404, `Not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // MySQL duplicate key, e.g. registering an email that already exists.
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'That record already exists.' });
  }
  // MySQL foreign key block, e.g. deleting a boarding point that a route still uses.
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'This record is still used by another record and cannot be deleted.' });
  }

  const status = err instanceof HttpError ? err.status : 500;
  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server.' : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
}
