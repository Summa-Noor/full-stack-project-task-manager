/**
 * constants.js
 * What: Shared allowed values for task status, priority and sorting.
 * Why: One source of truth, so the model, validators and services never disagree.
 * Used by: models/Task.js, validators/task.validator.js, services/task.service.js
 */
export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High"];
export const SORT_OPTIONS = ["newest", "oldest", "dueDate", "priority"];
