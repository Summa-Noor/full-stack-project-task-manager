/**
 * ThemeContext.jsx
 * What: Stores the current theme ("light" | "dark") and a toggle function.
 * Why: Any component can read/change the theme. The choice is saved in localStorage
 *      so it survives refresh. LIGHT is the default when nothing is saved.
 * How it works: we add/remove the `dark` class on <html>; the CSS variables in
 *      index.css change automatically, so no reload is needed.
 * Used by: main.jsx (provider), Header.jsx and AuthLayout.jsx (toggle button)
 */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";

export const ThemeContext = createContext(null);
const STORAGE_KEY = "theme";

const getSavedTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"; // default: light
  } catch {
    return "light"; // localStorage blocked (private mode etc.)
  }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getSavedTheme);

  // Runs whenever the theme changes: update <html> class and save the choice.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore: theme still works for this session */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
