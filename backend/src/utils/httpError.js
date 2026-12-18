// An Error that carries an HTTP status code. Throw it from a controller,
// and middleware/errorHandler.js turns it into a JSON response.
export default class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
