/**
 * Feedback.jsx
 * What: Loading spinner, full-page loader, empty state and error banner.
 * Why: Every page needs the same loading/empty/error look.
 */
import { Loader2, AlertCircle } from "lucide-react";

export const Spinner = ({ size = 18 }) => <Loader2 size={size} className="animate-spin" aria-hidden="true" />;

export const PageLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center text-accent" role="status" aria-label="Loading">
    <Spinner size={30} />
  </div>
);

export const EmptyState = ({ icon: Icon, title, text, action }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    {Icon && (
      <div className="tint-purple mb-4 flex size-12 items-center justify-center rounded-full">
        <Icon size={22} />
      </div>
    )}
    <h3 className="text-base font-semibold">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorBanner = ({ message, onRetry }) => (
  <div role="alert" className="card flex flex-wrap items-center gap-3 p-4 text-sm">
    <AlertCircle size={18} className="text-pink-fg" />
    <p className="flex-1">{message}</p>
    {onRetry && (
      <button className="btn btn-outline !h-8" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
