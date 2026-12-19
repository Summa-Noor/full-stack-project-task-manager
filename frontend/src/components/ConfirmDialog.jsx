/**
 * ConfirmDialog.jsx
 * What: A modal that asks "Are you sure?" before a destructive action (delete).
 * Closes with the Cancel button, a click on the dark backdrop, or the Esc key.
 * Used by: pages/Tasks.jsx, pages/TaskDetails.jsx
 */
import { useEffect } from "react";
import { Trash2 } from "lucide-react";
import { Spinner } from "./Feedback.jsx";

// `icon` and `tone` let the same dialog serve delete (red, trash) and logout (purple, door).
export default function ConfirmDialog({ open, title, message, confirmLabel = "Delete", icon: Icon = Trash2, tone = "danger", loading, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !loading && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={() => !loading && onCancel()} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"
        className="card page-enter relative w-full max-w-md p-6 !bg-surface">
        <div className={`${tone === "danger" ? "tint-red" : "tint-purple"} mb-4 flex size-11 items-center justify-center rounded-full`}>
          <Icon size={20} />
        </div>
        <h2 id="confirm-title" className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn btn-outline" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} disabled={loading}>
            {loading && <Spinner size={16} />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
