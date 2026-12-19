/**
 * auth.controller.js
 * What: Handles HTTP for signup, login, logout and "who am I".
 * Why: Controllers read the request, call a service, and send the response.
 * Used by: routes/auth.routes.js
 */
import * as authService from "../services/auth.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { SESSION_COOKIE_NAME, cookieFlags } from "../config/session.js";

// Starts a fresh session for the user. regenerate() creates a NEW session id first,
// which prevents "session fixation" (an attacker reusing a pre-login session id).
const startSession = (req, userId) =>
  new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = userId.toString(); // this is the "logged in" marker
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });

// Signup ONLY creates the account. It does not start a session, so nothing can fail
// AFTER the account is saved. The user logs in on the next step.
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await authService.registerUser({ name, email, password });
  sendSuccess(res, 201, "Account created successfully. Please log in.", { user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.authenticateUser({ email, password });
  await startSession(req, user._id);
  sendSuccess(res, 200, "Logged in successfully", { user });
});

// Destroys the session in MongoDB AND tells the browser to delete the cookie.
export const logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie(SESSION_COOKIE_NAME, cookieFlags);
    sendSuccess(res, 200, "Logged out successfully");
  });
};

// req.user was attached by requireAuth. The frontend calls this on page load
// to find out whether the browser still has a valid session.
export const getMe = (req, res) => sendSuccess(res, 200, "Current user", { user: req.user });
