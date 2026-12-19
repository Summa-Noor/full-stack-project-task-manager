/**
 * api.js
 * What: The ONE shared Axios instance + small error helpers.
 * Why: `withCredentials: true` makes the browser send the session cookie to the
 *      backend on every request. Without it, login would never "stick".
 * Used by: authService.js, taskService.js
 */
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// AuthContext registers a function here; we call it when the session has expired.
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

// A 401 on these URLs is normal (wrong password, not logged in yet), so ignore them.
const AUTH_URLS = ["/auth/login", "/auth/signup", "/auth/me", "/auth/logout"];

// If any OTHER request returns 401, the session expired -> log the user out locally.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (error.response?.status === 401 && !AUTH_URLS.some((u) => url.startsWith(u))) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  }
);

// Turns any Axios error into a readable message for the user.
export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.request ? "Cannot reach the server. Please check your connection." : "Something went wrong.");

// Converts the backend's [{field, message}] list into { field: message } for forms.
export const getFieldErrors = (error) =>
  (error.response?.data?.errors || []).reduce((acc, e) => {
    acc[e.field] = e.message;
    return acc;
  }, {});

export default api;
