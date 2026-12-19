/**
 * error.middleware.js
 * What: `notFound` handles unknown URLs; `errorHandler` is the ONE place where every
 *       error becomes a consistent JSON response: { success:false, message, errors? }
 * Why: Prevents crashes and stops stack traces/internal details leaking to clients.
 * Used by: app.js (must be registered last)
 */
import AppError from "../utils/AppError.js";

export const notFound = (req, res, next) =>
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

// Express recognises error middleware by its 4 parameters, so keep `next` even if unused.
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let errors = err.errors || null;

  // Mongoose schema validation failed -> 400
  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }
  // Bad ObjectId/cast (e.g. "abc" as an id) -> 400
  else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  }
  // MongoDB duplicate key (unique index, e.g. email) -> 409
  else if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  }
  // Malformed JSON body -> 400
  else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Request body contains invalid JSON";
  }

  if (statusCode >= 500) {
    console.error(err); // full details stay in the server log only
    if (process.env.NODE_ENV === "production") message = "Internal server error";
  }

  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
};
