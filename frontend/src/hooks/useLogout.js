/**
 * useLogout.js
 * What: Gives any component a `requestLogout()` function. Calling it opens the
 *       "Log out?" confirmation popup (the popup itself lives in DashboardLayout).
 * Why: Sidebar, Header menu and Profile page all need the same behaviour, so the
 *      popup is built ONCE in the layout and shared through this context.
 * Used by: components/Sidebar.jsx, components/Header.jsx, pages/Profile.jsx
 *          (provided by layouts/DashboardLayout.jsx)
 */
import { createContext, useContext } from "react";

export const LogoutContext = createContext(null);

export const useLogout = () => useContext(LogoutContext);
