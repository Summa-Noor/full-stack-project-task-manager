/**
 * RouteGuards.jsx
 * What: ProtectedRoute (needs login) and PublicRoute (login/signup only for guests).
 * Why: Keeps private pages private in the UI. The REAL protection is the backend's
 *      requireAuth middleware; this only gives a good user experience.
 * Used by: App.jsx
 */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { PageLoader } from "./Feedback.jsx";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />; // still checking the session cookie
  // Remember where the user wanted to go so we can send them back after login
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={location.state?.from?.pathname || "/"} replace />;
  return children;
}
