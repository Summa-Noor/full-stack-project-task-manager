/**
 * Sidebar.jsx
 * What: Left navigation (Dashboard, All Tasks, Create Task, Profile, Logout).
 * Responsive: fixed on large screens; on phones it slides in over the page.
 * Used by: layouts/DashboardLayout.jsx
 */
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ListTodo, PlusCircle, UserRound, LogOut, CheckCheck, X } from "lucide-react";
import { useLogout } from "../hooks/useLogout.js";

// `isActive` decides when the item is highlighted ("/tasks/new" must not highlight "All Tasks")
const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, isActive: (p) => p === "/" },
  { to: "/tasks", label: "All Tasks", icon: ListTodo, isActive: (p) => p.startsWith("/tasks") && p !== "/tasks/new" },
  { to: "/tasks/new", label: "Create Task", icon: PlusCircle, isActive: (p) => p === "/tasks/new" },
  { to: "/profile", label: "Profile", icon: UserRound, isActive: (p) => p === "/profile" },
];

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const handleLogout = useLogout();

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-on-primary">
              <CheckCheck size={19} />
            </span>
            <span className="font-heading text-lg font-bold">TaskFlow</span>
          </Link>
          <button className="icon-btn lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(({ to, label, icon: Icon, isActive }) => {
            const active = isActive(pathname);
            return (
              <Link key={to} to={to} onClick={onClose} aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${active ? "tint-purple" : "text-muted hover:bg-hover hover:text-fg"}`}>
                <Icon size={18} /> {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <button onClick={handleLogout}
            className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted transition hover:bg-hover hover:text-fg">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
