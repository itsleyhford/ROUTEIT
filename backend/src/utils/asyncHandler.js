// Wraps an async controller so a thrown error (or rejected promise)
// is passed to Express's error handler instead of crashing the server.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
