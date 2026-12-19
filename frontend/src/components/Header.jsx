/**
 * Header.jsx
 * What: Top bar: page title, search, Light/Dark toggle and the user menu (profile, logout).
 * Used by: layouts/DashboardLayout.jsx
 */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Sun, Moon, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { useTheme } from "../hooks/useTheme.js";
import { useLogout } from "../hooks/useLogout.js";

const getTitle = (p) =>
  p === "/" ? "Dashboard"
  : p === "/tasks" ? "All Tasks"
  : p === "/tasks/new" ? "Create Task"
  : p.endsWith("/edit") ? "Edit Task"
  : p.startsWith("/tasks/") ? "Task Details"
  : p === "/profile" ? "Profile"
  : "";

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const handleLogout = useLogout();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the user menu when clicking anywhere outside it
  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Header search sends the user to the All Tasks page with ?search=...
  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/tasks?search=${encodeURIComponent(query.trim())}`);
  };

  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur sm:px-6">
      <button className="icon-btn lg:hidden" onClick={onMenuClick} aria-label="Open menu"><Menu size={20} /></button>
      <h1 className="text-lg font-bold sm:text-xl">{getTitle(pathname)}</h1>

      <form onSubmit={handleSearch} role="search" className="relative mx-auto hidden w-full max-w-sm md:block">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input className="input !pl-9" type="search" placeholder="Search tasks by title..." value={query}
          onChange={(e) => setQuery(e.target.value)} aria-label="Search tasks" />
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <button className="icon-btn" onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="relative" ref={menuRef}>
          <button onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg pr-2 pl-1 transition hover:bg-hover">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary">{initial}</span>
            <span className="hidden max-w-[8rem] truncate text-sm font-medium sm:block">{user?.name}</span>
          </button>
          {menuOpen && (
            <div role="menu" className="card page-enter absolute right-0 mt-2 w-56 !bg-surface p-1.5 shadow-lg">
              <div className="border-b border-line px-3 py-2">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
              <Link to="/profile" role="menuitem" onClick={() => setMenuOpen(false)}
                className="mt-1 flex h-9 items-center gap-2 rounded-md px-3 text-sm hover:bg-hover"><UserRound size={16} /> Profile</Link>
              <button role="menuitem" onClick={handleLogout}
                className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-sm hover:bg-hover"><LogOut size={16} /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
