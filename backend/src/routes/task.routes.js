/**
 * task.routes.js
 * What: Maps /api/v1/tasks/* URLs to validators and controller functions.
 * Used by: routes/index.js
 */
import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createTaskRules, replaceTaskRules, patchTaskRules,
  taskIdRules, listTaskQueryRules, requireAtLeastOneField,
} from "../validators/task.validator.js";

const router = Router();

router.use(requireAuth); // every task route requires a logged-in user

router.post("/", createTaskRules, validate, taskController.createTask);
router.get("/", listTaskQueryRules, validate, taskController.getTasks);

// IMPORTANT: "/stats" must be declared BEFORE "/:id",
// otherwise Express would treat the word "stats" as a task id.
router.get("/stats", taskController.getStats);

router.get("/:id", taskIdRules, validate, taskController.getTask);
router.put("/:id", taskIdRules, replaceTaskRules, validate, taskController.replaceTask);
router.patch("/:id", taskIdRules, requireAtLeastOneField, patchTaskRules, validate, taskController.patchTask);
router.delete("/:id", taskIdRules, validate, taskController.removeTask);

export default router;
