/**
 * format.js
 * What: Date helpers and the mapping from status/priority to badge colors.
 * Used by: task components and pages
 */
export const STATUSES = ["Pending", "In Progress", "Completed"];
export const PRIORITIES = ["Low", "Medium", "High"];

// Due dates are stored as UTC midnight, so we format in UTC to avoid "one day off" bugs.
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "No due date";

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

// "2026-12-31T00:00:00.000Z" -> "2026-12-31" (the format <input type="date"> needs)
export const toDateInputValue = (iso) => (iso ? iso.slice(0, 10) : "");

export const isOverdue = (task) =>
  Boolean(task.dueDate) && task.status !== "Completed" && task.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10);

// CSS tint classes are defined in index.css
export const STATUS_TINT = { Pending: "tint-pink", "In Progress": "tint-blue", Completed: "tint-green" };
export const PRIORITY_TINT = { High: "tint-red", Medium: "tint-orange", Low: "tint-teal" };
