/**
 * task.controller.js
 * What: HTTP handlers for the task endpoints.
 * Why: Reads the request, calls task.service, returns a consistent response.
 * Used by: routes/task.routes.js
 */
import * as taskService from "../services/task.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

const TASK_FIELDS = ["title", "description", "status", "priority", "dueDate"];

// Whitelist: copy ONLY known fields from the body. This stops a client from sending
// extra fields such as `userId` to take over or reassign a task (mass assignment).
const pickTaskFields = (body) =>
  TASK_FIELDS.reduce((picked, field) => {
    if (body[field] !== undefined) picked[field] = body[field];
    return picked;
  }, {});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, pickTaskFields(req.body));
  sendSuccess(res, 201, "Task created successfully", { task });
});

export const getTasks = asyncHandler(async (req, res) => {
  const { tasks, pagination } = await taskService.getTasks(req.user._id, req.query);
  sendSuccess(res, 200, "Tasks retrieved successfully", { tasks }, { pagination });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user._id, req.params.id);
  sendSuccess(res, 200, "Task retrieved successfully", { task });
});

// PUT = REPLACE the whole task. Fields not sent go back to their defaults.
export const replaceTask = asyncHandler(async (req, res) => {
  const defaults = { description: "", status: "Pending", priority: "Medium", dueDate: null };
  const updates = { ...defaults, ...pickTaskFields(req.body) };
  const task = await taskService.updateTask(req.user._id, req.params.id, updates);
  sendSuccess(res, 200, "Task updated successfully", { task });
});

// PATCH = change ONLY the fields that were sent.
export const patchTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user._id, req.params.id, pickTaskFields(req.body));
  sendSuccess(res, 200, "Task updated successfully", { task });
});

export const removeTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user._id, req.params.id);
  sendSuccess(res, 200, "Task deleted permanently");
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await taskService.getTaskStats(req.user._id);
  sendSuccess(res, 200, "Task statistics retrieved successfully", { stats });
});
