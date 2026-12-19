/**
 * AuthLayout.jsx
 * What: Centered card layout for Login and Signup (includes the theme toggle).
 * Used by: pages/Login.jsx, pages/Signup.jsx
 */
import { CheckCheck, Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme.js";

export default function AuthLayout({ title, subtitle, children, footer }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <button className="icon-btn absolute top-4 right-4" onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
        {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <div className="page-enter w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-on-primary"><CheckCheck size={24} /></span>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
        </div>
        <div className="card p-6 sm:p-7">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}
