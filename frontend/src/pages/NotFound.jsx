/** NotFound.jsx: shown for any unknown URL. */
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center">
      <p className="font-heading text-6xl font-extrabold text-accent">404</p>
      <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
      <p className="mt-1.5 text-sm text-muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-6">Go to dashboard</Link>
    </div>
  );
}
