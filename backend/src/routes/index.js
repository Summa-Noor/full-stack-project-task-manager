/**
 * routes/index.js
 * What: Combines all route files under the /api/v1 prefix.
 * Used by: app.js
 */
import { Router } from "express";
import authRoutes from "./auth.routes.js";
import taskRoutes from "./task.routes.js";

const router = Router();

router.get("/health", (req, res) =>
  res.status(200).json({ success: true, message: "Task Manager API is running" })
);
router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);

export default router;
