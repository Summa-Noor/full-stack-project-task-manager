/**
 * authService.js
 * What: Functions that call the /auth API endpoints.
 * Why: Components never call Axios directly; API logic stays in one place.
 * Used by: context/AuthContext.jsx
 */
import api from "./api.js";

export const signup = async (data) => (await api.post("/auth/signup", data)).data.data.user;
export const login = async (data) => (await api.post("/auth/login", data)).data.data.user;
export const logout = async () => api.post("/auth/logout");
// Asks the server "is my session still valid?" Used when the app loads/refreshes.
export const getMe = async () => (await api.get("/auth/me")).data.data.user;
