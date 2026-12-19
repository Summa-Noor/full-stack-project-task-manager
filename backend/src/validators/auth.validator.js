/**
 * auth.validator.js
 * What: express-validator rules for signup and login bodies.
 * Why: Rejects bad input early, before it reaches services or the database.
 * Used by: routes/auth.routes.js
 */
import { body } from "express-validator";

export const signupRules = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required").bail()
    .isLength({ min: 2, max: 50 }).withMessage("Name must be 2-50 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required").bail()
    .isEmail().withMessage("Please provide a valid email").bail()
    .toLowerCase(),
  body("password")
    .notEmpty().withMessage("Password is required").bail()
    .isLength({ min: 8, max: 72 }).withMessage("Password must be 8-72 characters") // bcrypt ignores >72 bytes
    .matches(/[A-Za-z]/).withMessage("Password must contain a letter")
    .matches(/\d/).withMessage("Password must contain a number"),
];

export const loginRules = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required").bail()
    .isEmail().withMessage("Please provide a valid email").bail()
    .toLowerCase(),
  body("password").notEmpty().withMessage("Password is required"),
];
