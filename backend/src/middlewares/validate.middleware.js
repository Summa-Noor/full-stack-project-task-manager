/**
 * validate.middleware.js
 * What: Collects express-validator results and turns failures into a 400 error.
 * Why: Validators only *record* problems; this stops the request if any were found.
 * Used by: routes (placed right after the validator arrays)
 */
import { validationResult } from "express-validator";
import AppError from "../utils/AppError.js";

export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // onlyFirstError: show one message per field instead of several
  const errors = result
    .array({ onlyFirstError: true })
    .map((e) => ({ field: e.path, message: e.msg }));
  next(new AppError("Validation failed", 400, errors));
};
