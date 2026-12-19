/**
 * AppError.js
 * What: A custom error class that carries an HTTP status code (and optional field errors).
 * Why: Lets services say `throw new AppError("Not found", 404)`; the central error
 *      middleware then turns it into a clean JSON response.
 * Used by: services, middlewares, validators
 */
export default class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // e.g. [{ field: "title", message: "Title is required" }]
    this.isOperational = true; // marks it as an expected error (not a bug)
    Error.captureStackTrace(this, this.constructor);
  }
}
