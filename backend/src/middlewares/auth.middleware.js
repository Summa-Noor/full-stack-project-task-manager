/**
 * auth.middleware.js
 * What: `requireAuth` blocks requests that don't have a valid logged-in session.
 * Why: Protects private routes on the SERVER (frontend checks alone can be bypassed).
 * Used by: routes/auth.routes.js (/me) and routes/task.routes.js (all task routes)
 */
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { getUserById } from "../services/auth.service.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  // 1. No userId in the session -> not logged in
  if (!req.session?.userId) throw new AppError("Please log in to continue", 401);

  // 2. Load the user (also handles accounts that were deleted after login)
  const user = await getUserById(req.session.userId);
  if (!user) throw new AppError("Session is no longer valid. Please log in again", 401);

  req.user = user; // available to every later handler
  next();
});
