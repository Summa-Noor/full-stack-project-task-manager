/**
 * session.js
 * What: Configures express-session with a MongoDB-backed store (connect-mongo).
 * Why: The default MemoryStore leaks memory and loses all logins on restart.
 *      Storing sessions in MongoDB keeps users logged in across restarts/refreshes.
 * How sessions work: after login the server saves { userId } in the "sessions"
 *      collection and sends the browser a cookie holding only a signed session id.
 *      On each request the browser sends the cookie back and Express looks the session up.
 * Used by: app.js, controllers/auth.controller.js (cookie options for logout)
 */
import session from "express-session";
import MongoStore from "connect-mongo";

const isProduction = process.env.NODE_ENV === "production";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const SESSION_COOKIE_NAME = "sid";

// Cookie flags:
// httpOnly -> JavaScript in the browser cannot read the cookie (blocks XSS theft)
// secure   -> HTTPS only (enabled in production)
// sameSite -> "lax" blocks the cookie on cross-site POSTs (basic CSRF protection).
//             (If you ever deploy frontend and backend on different domains, use "none" + secure.)
export const cookieFlags = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
};

export const createSessionMiddleware = () => {
  if (!process.env.MONGODB_URI || !process.env.SESSION_SECRET) {
    throw new Error("MONGODB_URI and SESSION_SECRET must be set in backend/.env");
  }
  return session({
    name: SESSION_COOKIE_NAME,
    secret: process.env.SESSION_SECRET, // signs the session-id cookie
    resave: false, // don't re-save unchanged sessions
    saveUninitialized: false, // don't create sessions for visitors who never log in
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
      ttl: SEVEN_DAYS_MS / 1000, // MongoDB auto-deletes expired sessions
    }),
    cookie: { ...cookieFlags, maxAge: SEVEN_DAYS_MS },
  });
};
