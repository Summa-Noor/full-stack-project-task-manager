/**
 * apiResponse.js
 * What: Builds the one consistent success response shape used by every endpoint:
 *       { success: true, message, data, ...extra }
 * Why: The frontend can rely on the same structure everywhere.
 * Used by: controllers
 */
export const sendSuccess = (res, statusCode, message, data = null, extra = {}) =>
  res.status(statusCode).json({ success: true, message, data, ...extra });
