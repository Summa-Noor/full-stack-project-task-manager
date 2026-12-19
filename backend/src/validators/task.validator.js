/**
 * task.validator.js
 * What: express-validator rules for task bodies, the :id param and list query strings.
 * Why: Guarantees services only receive valid data, and bad IDs return 400 (not a crash).
 * Used by: routes/task.routes.js
 */
import { body, param, query } from "express-validator";
import AppError from "../utils/AppError.js";
import { TASK_STATUSES, TASK_PRIORITIES, SORT_OPTIONS } from "../utils/constants.js";

const oneOf = (list) => `must be one of: ${list.join(", ")}`;

// Builds the rules for task fields. For PUT/POST the title is required;
// for PATCH every field is optional.
const taskFieldRules = ({ requireTitle }) => [
  (requireTitle ? body("title") : body("title").optional())
    .trim()
    .notEmpty().withMessage("Title is required").bail()
    .isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
  // values:"falsy" lets the frontend send "" or null to clear a field
  body("description")
    .optional({ values: "falsy" })
    .isString().withMessage("Description must be text").bail()
    .isLength({ max: 1000 }).withMessage("Description cannot exceed 1000 characters"),
  body("status").optional().isIn(TASK_STATUSES).withMessage(`Status ${oneOf(TASK_STATUSES)}`),
  body("priority").optional().isIn(TASK_PRIORITIES).withMessage(`Priority ${oneOf(TASK_PRIORITIES)}`),
  body("dueDate")
    .optional({ values: "falsy" })
    .isISO8601().withMessage("Due date must be a valid date (e.g. 2026-12-31)"),
];

export const createTaskRules = taskFieldRules({ requireTitle: true });
export const replaceTaskRules = taskFieldRules({ requireTitle: true }); // PUT
export const patchTaskRules = taskFieldRules({ requireTitle: false }); // PATCH

// PATCH with an empty body makes no sense, so reject it.
export const requireAtLeastOneField = (req, res, next) => {
  const fields = ["title", "description", "status", "priority", "dueDate"];
  if (!fields.some((f) => req.body?.[f] !== undefined)) {
    return next(new AppError("Provide at least one field to update", 400));
  }
  next();
};

// Invalid ObjectIds are rejected here with a clear 400 message.
export const taskIdRules = [param("id").isMongoId().withMessage("Invalid task ID")];

export const listTaskQueryRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
  query("status").optional({ checkFalsy: true }).isIn(TASK_STATUSES).withMessage(`status ${oneOf(TASK_STATUSES)}`),
query("priority").optional({ checkFalsy: true }).isIn(TASK_PRIORITIES).withMessage(`priority ${oneOf(TASK_PRIORITIES)}`),
  query("sort").optional().isIn(SORT_OPTIONS).withMessage(`sort ${oneOf(SORT_OPTIONS)}`),
  query("search").optional().isString().isLength({ max: 100 }).withMessage("search is too long"),
];
