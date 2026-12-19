/**
 * asyncHandler.js
 * What: Wraps an async route handler so any thrown error goes to Express' error middleware.
 * Why: Avoids writing try/catch in every controller.
 * Used by: controllers and middlewares
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
