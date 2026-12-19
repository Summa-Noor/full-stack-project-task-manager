/** Profile.jsx: shows the current user's account info (from GET /auth/me). */
import { Mail, CalendarDays, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { useLogout } from "../hooks/useLogout.js";
import { formatDateTime } from "../utils/format.js";

export default function Profile() {
  const { user } = useAuth();
  const handleLogout = useLogout();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Profile</h2>
        <p className="mt-1 text-sm text-muted">Your account information.</p>
      </div>
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary font-heading text-2xl font-bold text-on-primary">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xl font-bold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
        </div>
        <dl className="mt-6 space-y-4 border-t border-line pt-6">
          <div className="flex items-center gap-3 text-sm">
            <Mail size={17} className="text-accent" /><dt className="w-28 text-muted">Email</dt><dd className="truncate font-medium">{user.email}</dd>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <CalendarDays size={17} className="text-accent" /><dt className="w-28 text-muted">Member since</dt><dd className="font-medium">{formatDateTime(user.createdAt)}</dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-end border-t border-line pt-5">
          <button className="btn btn-outline" onClick={handleLogout}><LogOut size={16} /> Logout</button>
        </div>
      </div>
    </div>
  );
}
