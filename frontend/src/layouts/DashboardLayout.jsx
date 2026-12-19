/**
 * DashboardLayout.jsx
 * What: The shell for all private pages: Sidebar + Header + the current page (<Outlet />).
 * Also owns the "Log out?" confirmation popup, shared with every logout button
 * (sidebar, header menu, profile page) through LogoutContext.
 * Used by: App.jsx
 */
import { useCallback, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import Header from "../components/Header.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { LogoutContext } from "../hooks/useLogout.js";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false); // only matters on small screens
  const [confirmOpen, setConfirmOpen] = useState(false); // is the logout popup visible?
  const [loggingOut, setLoggingOut] = useState(false);
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Every logout button calls this: it only OPENS the popup (nothing is logged out yet)
  const requestLogout = useCallback(() => setConfirmOpen(true), []);

  // Runs when the user presses "Log out" inside the popup
  const confirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout(); // destroys the server session + clears local user
    } catch {
      /* even if the request failed, the local user is cleared, so continue */
    }
    toast.success("You have been logged out");
    navigate("/login", { replace: true });
  };

  return (
    <LogoutContext.Provider value={requestLogout}>
      <div className="min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="lg:pl-64">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          {/* key={pathname} replays the small fade-in animation on every page change */}
          <main key={pathname} className="page-enter mx-auto w-full max-w-7xl p-4 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        loading={loggingOut}
        icon={LogOut}
        tone="primary"
        title="Log out?"
        message="You will need to log in again to access your tasks."
        confirmLabel="Log out"
        onConfirm={confirmLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </LogoutContext.Provider>
  );
}
