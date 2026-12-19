/**
 * taskService.js
 * What: Functions that call the /tasks API endpoints.
 * Used by: pages (Dashboard, Tasks, CreateTask, EditTask, TaskDetails)
 */
import api from "./api.js";

// Returns { tasks, pagination }. `params` = { page, limit, search, status, priority, sort }
export const getTasks = async (params) => {
  const res = await api.get("/tasks", { params });
  return { tasks: res.data.data.tasks, pagination: res.data.pagination };
};
export const getTask = async (id) => (await api.get(`/tasks/${id}`)).data.data.task;
export const createTask = async (data) => (await api.post("/tasks", data)).data.data.task;
export const replaceTask = async (id, data) => (await api.put(`/tasks/${id}`, data)).data.data.task; // PUT: full update
export const patchTask = async (id, data) => (await api.patch(`/tasks/${id}`, data)).data.data.task; // PATCH: partial
export const deleteTask = async (id) => api.delete(`/tasks/${id}`);
export const getStats = async () => (await api.get("/tasks/stats")).data.data.stats;
