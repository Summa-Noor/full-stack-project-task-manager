/**
 * app.js
 * What: Builds the Express app: middleware order, routes, error handling.
 * Why: Separate from server.js so "setup" and "start" stay apart.
 * Used by: server.js
 */
import express from "express";
import cors from "cors";
import { createSessionMiddleware } from "./config/session.js";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
const app = express();

// Behind a proxy (Render, Railway...) this lets Express see HTTPS so secure cookies work
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// CORS: allow ONLY our frontend, and allow cookies (credentials) to be sent.
// The frontend Axios instance must also set withCredentials: true.
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

app.use(express.json({ limit: "10kb" })); // parse JSON bodies, reject huge ones
app.use(createSessionMiddleware()); // adds req.session to every request


// Friendly message for the root URL (so "/" does not show a 404)
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Manager API is running. Try /api/v1/health",
  });
});

app.use("/api/v1", routes);

// These two MUST be last: 404 for unknown URLs, then the central error handler
app.use(notFound);
app.use(errorHandler);

export default app;
