
/**
 * TaskDetails.jsx
 * What: Full information about one task + actions (mark completed, edit, delete).
 * "Mark as completed" uses PATCH so only the status changes.
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  CheckCircle2,
  CalendarDays,
  CalendarPlus,
  RefreshCw,
} from "lucide-react";

import { StatusBadge, PriorityBadge } from "../components/Badges.jsx";
import { PageLoader, ErrorBanner, Spinner } from "../components/Feedback.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import * as taskService from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { useToast } from "../hooks/useToast.js";
import { formatDate, formatDateTime, isOverdue } from "../utils/format.js";

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [task, setTask] = useState(null);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Fetch task details when the page loads or task ID changes.
  useEffect(() => {
    let ignore = false;

    taskService
      .getTask(id)
      .then((t) => !ignore && setTask(t))
      .catch((err) => !ignore && setError(getErrorMessage(err)));

    return () => {
      ignore = true;
    };
  }, [id]);

  // Update only the task status.
  const markCompleted = async () => {
    setBusy(true);

    try {
      setTask(await taskService.patchTask(id, { status: "Completed" }));
      toast.success("Task marked as completed");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Delete the task and return to the tasks page.
  const handleDelete = async () => {
    setBusy(true);

    try {
      await taskService.deleteTask(id);
      toast.success("Task deleted");
      navigate("/tasks", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorBanner message={error} />
        <Link to="/tasks" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to tasks
        </Link>
      </div>
    );
  }

  if (!task) return <PageLoader />;

  // Details displayed in the task information section.
  const meta = [
    {
      icon: CalendarDays,
      label: "Due date",
      value: formatDate(task.dueDate),
      alert: isOverdue(task),
    },
    {
      icon: CalendarPlus,
      label: "Created",
      value: formatDateTime(task.createdAt),
    },
    {
      icon: RefreshCw,
      label: "Last updated",
      value: formatDateTime(task.updatedAt),
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft size={16} /> Back to tasks
      </Link>

      <article className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {isOverdue(task) && (
            <span className="badge tint-pink">Overdue</span>
          )}
        </div>

        <h2 className="mt-3 text-2xl font-bold break-words">
          {task.title}
        </h2>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-muted">Description</h3>
          <p className="mt-1.5 break-words whitespace-pre-wrap">
            {task.description || (
              <span className="text-muted">No description provided.</span>
            )}
          </p>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
          {meta.map(({ icon: Icon, label, value, alert }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="tint-purple flex size-9 shrink-0 items-center justify-center rounded-lg">
                <Icon size={17} />
              </span>

              <div>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className={`text-sm font-medium ${alert ? "text-pink-fg" : ""}`}>
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-line pt-5">
          {task.status !== "Completed" && (
            <button
              className="btn btn-outline"
              onClick={markCompleted}
              disabled={busy}
            >
              {busy ? <Spinner size={16} /> : <CheckCircle2 size={16} />}
              Mark as completed
            </button>
          )}

          <Link to={`/tasks/${id}/edit`} className="btn btn-primary">
            <Pencil size={16} /> Edit
          </Link>

          <button
            className="btn btn-outline hover:!text-pink-fg"
            onClick={() => setConfirmOpen(true)}
            disabled={busy}
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        loading={busy}
        title="Delete this task?"
        message="This task will be permanently deleted. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
