/**
 * ToastContext.jsx
 * What: Small pop-up notifications ("Task created", "Something went wrong").
 * Used by: any component via useToast() -> toast.success("...") / toast.error("...")
 */
import { createContext, useCallback, useMemo, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const add = useCallback(
    (type, message) => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list, { id, type, message }]);
      setTimeout(() => remove(id), 3500); // auto-dismiss
    },
    [remove]
  );

  const value = useMemo(
    () => ({ success: (m) => add("success", m), error: (m) => add("error", m) }),
    [add]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="card page-enter flex items-start gap-3 p-3 pr-2 text-sm">
            {t.type === "success" ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-pink-fg" />
            )}
            <p className="flex-1">{t.message}</p>
            <button className="icon-btn !size-7" onClick={() => remove(t.id)} aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
