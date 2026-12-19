/**
 * Tasks.jsx
 * What: "All Tasks" list with search, filters, sorting, pagination, view/edit/delete.
 * How: the filters live in the URL (?search=&status=&priority=&sort=&page=), so
 *      refresh, back button and header search all keep working together.
 */
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Plus, Eye, Pencil, Trash2, ClipboardList, SearchX } from "lucide-react";
import { StatusBadge, PriorityBadge } from "../components/Badges.jsx";
import { PageLoader, ErrorBanner, EmptyState } from "../components/Feedback.jsx";
import Pagination from "../components/Pagination.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { Select, STATUS_DOTS, PRIORITY_DOTS } from "../components/FormControls.jsx";
import * as taskService from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { useToast } from "../hooks/useToast.js";
import { STATUSES, PRIORITIES, formatDate, isOverdue } from "../utils/format.js";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "dueDate", label: "Due date" },
  { value: "priority", label: "Priority (High → Low)" },
];
// Options for the filter dropdowns ("" = no filter)
const STATUS_OPTIONS = [{ value: "", label: "All statuses" }, ...STATUSES.map((s) => ({ value: s, label: s }))];
const PRIORITY_OPTIONS = [{ value: "", label: "All priorities" }, ...PRIORITIES.map((p) => ({ value: p, label: p }))];
// Same column layout for the header row and every task row (stacks on small screens)
const ROW = "md:grid md:grid-cols-[minmax(0,1fr)_120px_110px_120px_112px] md:items-center md:gap-4";

export default function Tasks() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0); // bump to force a refetch
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const priority = searchParams.get("priority") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  // Sets/removes ONE query param. Changing any filter resets to page 1.
  const updateParam = useCallback((key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }, [setSearchParams]);

  // Search box: type freely, but only update the URL/API after 400ms of silence.
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => { setSearchInput(search); }, [search]); // header search / back button
  useEffect(() => {
    if (debouncedSearch.trim() !== search) updateParam("search", debouncedSearch.trim());
  }, [debouncedSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch whenever any filter changes. `ignore` drops answers from outdated requests.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    taskService
      .getTasks({ page, search, status, priority, sort })
      .then((data) => {
        if (ignore) return;
        setTasks(data.tasks);
        setPagination(data.pagination);
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [page, search, status, priority, sort, reload]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await taskService.deleteTask(deleteTarget._id);
      toast.success("Task deleted");
      setDeleteTarget(null);
      // If we deleted the last item on a page, go back one page
      if (tasks.length === 1 && page > 1) updateParam("page", String(page - 1));
      else setReload((n) => n + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(search || status || priority);
  const clearFilters = () => { setSearchInput(""); setSearchParams({}); };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">All Tasks</h2>
          <p className="mt-1 text-sm text-muted">Search, filter and manage everything in one place.</p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary"><Plus size={16} /> New Task</Link>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_170px_170px_200px_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input className="input !pl-9" type="search" placeholder="Search by title..." value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)} aria-label="Search by title" />
        </div>
        <Select id="filter-status" ariaLabel="Filter by status" value={status} options={STATUS_OPTIONS}
          dotClasses={STATUS_DOTS} onChange={(v) => updateParam("status", v)} />
        <Select id="filter-priority" ariaLabel="Filter by priority" value={priority} options={PRIORITY_OPTIONS}
          dotClasses={PRIORITY_DOTS} onChange={(v) => updateParam("priority", v)} />
        <Select id="sort-tasks" ariaLabel="Sort tasks" value={sort} options={SORTS}
          onChange={(v) => updateParam("sort", v)} />
        {hasFilters && <button className="btn btn-outline" onClick={clearFilters}>Clear</button>}
      </div>

      {error ? (
        <ErrorBanner message={error} onRetry={() => setReload((n) => n + 1)} />
      ) : loading && !pagination ? (
        <PageLoader />
      ) : (
        <div className={`card overflow-hidden transition-opacity ${loading ? "opacity-60" : ""}`}>
          {tasks.length === 0 ? (
            hasFilters ? (
              <EmptyState icon={SearchX} title="No tasks match your filters" text="Try a different search or clear the filters."
                action={<button className="btn btn-outline" onClick={clearFilters}>Clear filters</button>} />
            ) : (
              <EmptyState icon={ClipboardList} title="No tasks yet" text="Create your first task to get started."
                action={<Link to="/tasks/new" className="btn btn-primary"><Plus size={16} /> Create Task</Link>} />
            )
          ) : (
            <>
              <div className={`hidden border-b border-line px-5 py-3 text-xs font-semibold tracking-wide text-muted uppercase md:grid md:grid-cols-[minmax(0,1fr)_120px_110px_120px_112px] md:gap-4`}>
                <span>Task</span><span>Status</span><span>Priority</span><span>Due date</span><span className="text-right">Actions</span>
              </div>
              <ul className="divide-y divide-line">
                {tasks.map((task) => (
                  <li key={task._id} className={`${ROW} flex flex-col gap-2 px-5 py-4 transition hover:bg-hover`}>
                    <div className="min-w-0">
                      <Link to={`/tasks/${task._id}`} className="block truncate font-medium hover:text-accent">{task.title}</Link>
                      {task.description && <p className="truncate text-sm text-muted">{task.description}</p>}
                    </div>
                    <div><StatusBadge status={task.status} /></div>
                    <div><PriorityBadge priority={task.priority} /></div>
                    <p className={`text-sm ${isOverdue(task) ? "font-medium text-pink-fg" : "text-muted"}`}>
                      {isOverdue(task) && "Overdue · "}{formatDate(task.dueDate)}
                    </p>
                    <div className="flex gap-1 md:justify-end">
                      <button className="icon-btn" aria-label={`View ${task.title}`} onClick={() => navigate(`/tasks/${task._id}`)}><Eye size={17} /></button>
                      <button className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => navigate(`/tasks/${task._id}/edit`)}><Pencil size={17} /></button>
                      <button className="icon-btn hover:!text-pink-fg" aria-label={`Delete ${task.title}`} onClick={() => setDeleteTarget(task)}><Trash2 size={17} /></button>
                    </div>
                  </li>
                ))}
              </ul>
              {pagination && <Pagination pagination={pagination} onPageChange={(p) => updateParam("page", String(p))} />}
            </>
          )}
        </div>
      )}

      <ConfirmDialog open={Boolean(deleteTarget)} loading={deleting} title="Delete this task?"
        message={`"${deleteTarget?.title}" will be permanently deleted. This cannot be undone.`}
        onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
