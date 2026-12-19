/**
 * auth.routes.js
 * What: Maps /api/v1/auth/* URLs to validators and controller functions.
 * Used by: routes/index.js
 */
import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { signupRules, loginRules } from "../validators/auth.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

// Order matters: validator rules -> validate -> controller
router.post("/signup", signupRules, validate, authController.signup);
router.post("/login", loginRules, validate, authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.getMe);

export default router;
