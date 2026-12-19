/**
 * AuthContext.jsx
 * What: Holds the logged-in user and the login/signup/logout actions.
 * Why: On every page load it asks the server (GET /auth/me) whether the session cookie
 *      is still valid, so users STAY logged in after a refresh.
 * Used by: main.jsx (provider), RouteGuards, pages, Header, Sidebar
 */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService.js";
import { setUnauthorizedHandler } from "../services/api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until the first /auth/me answer

  useEffect(() => {
    let active = true; // avoids setting state if the component unmounted
    authService
      .getMe()
      .then((u) => active && setUser(u))
      .catch(() => active && setUser(null)) // 401 = not logged in, which is fine
      .finally(() => active && setLoading(false));

    // If any API call later returns 401 (expired session), drop the user.
    setUnauthorizedHandler(() => setUser(null));
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => setUser(await authService.login(credentials)), []);
  // Creates the account only. The user is NOT logged in yet; they log in on the next page.
  const signup = useCallback(async (data) => {
    await authService.signup(data);
  }, []);
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null); // always clear local state, even if the request failed
    }
  }, []);

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading, login, signup, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
