/**
 * Dashboard.jsx
 * What: Overview page: 7 stat cards, recent tasks, priority + status charts, quick actions.
 * Data: ALL numbers come from GET /tasks/stats and GET /tasks (nothing is hard-coded).
 * Refresh: the page reloads its data every time it opens, so after creating, editing or
 *          deleting a task (which navigate back here or to other pages) the numbers are fresh.
 *
 * Motion (all inside this file, no extra CSS needed):
 *  - DashboardSkeleton : shimmering placeholder shown while data loads
 *  - Reveal            : sections fade + slide up when they scroll into view
 *  - CountUp           : stat numbers count up from 0
 *  - PriorityBar       : progress bars grow to their value when scrolled into view
 * Everything is switched off automatically for people who enabled "reduce motion"
 * in their operating system (accessibility).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ListChecks, CheckCircle2, Clock, Loader, Flag, Plus, ListTodo, Eye, ClipboardList } from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import DonutChart from "../components/DonutChart.jsx";
import { StatusBadge, PriorityBadge } from "../components/Badges.jsx";
import { ErrorBanner, EmptyState } from "../components/Feedback.jsx";
import * as taskService from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { useAuth } from "../hooks/useAuth.js";
import { formatDate, isOverdue } from "../utils/format.js";

/* ------------------------------------------------------------------ */
/* Motion helpers                                                      */
/* ------------------------------------------------------------------ */

// True when the user asked their device to reduce animations
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tells us when an element has scrolled into view (uses IntersectionObserver).
// Returns [ref, inView]: attach `ref` to an element; `inView` becomes true ONCE.
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // No animation wanted (or very old browser): just show the content immediately
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect(); // animate only the first time
        }
      },
      { threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

// Wrapper: fades in and slides up when it scrolls into view. `delay` (ms) staggers items.
function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// Counts from 0 up to `end` with an "ease-out" curve (fast at first, slow at the end).
function CountUp({ end, duration = 900 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion() || end === 0) {
      setValue(end);
      return;
    }
    let frame;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1); // 0 -> 1
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(end * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame); // stop if the component unmounts
  }, [end, duration]);

  return <>{value}</>;
}

// One priority progress bar. It grows from 0% to its real value once visible.
function PriorityBar({ label, value, total, barClass, delay }) {
  const [ref, inView] = useInView(0.4);
  const pct = total ? Math.round((value / total) * 100) : 0;

  return (
    <div ref={ref}>
      <div className="mb-1.5 flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted">
          {value} ({pct}%)
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} priority`}
      >
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out motion-reduce:transition-none ${barClass}`}
          style={{ width: inView ? `${pct}%` : "0%", transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading skeleton: same layout as the real dashboard                 */
/* ------------------------------------------------------------------ */

// A grey pulsing block. `motion-safe:` means the pulse is skipped for reduced-motion users.
const Bone = ({ className = "" }) => <div className={`rounded-lg bg-line motion-safe:animate-pulse ${className}`} />;

function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-8" role="status" aria-label="Loading dashboard">
      {/* Greeting */}
      <div className="space-y-2.5">
        <Bone className="h-8 w-56" />
        <Bone className="h-4 w-72 max-w-full" />
      </div>

      {/* 7 stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="card flex h-24 items-center gap-3 p-3.5 sm:h-28 sm:gap-4 sm:p-5"
          >
            <Bone className="size-10 shrink-0 !rounded-xl sm:size-12" />
            <div className="flex-1 space-y-2.5">
              <Bone className="h-3.5 w-20" />
              <Bone className="h-7 w-12" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent tasks */}
        <div className="card lg:col-span-2">
          <div className="border-b border-line px-5 py-4">
            <Bone className="h-5 w-32" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex-1 space-y-2">
                  <Bone className="h-4 w-2/3" />
                  <Bone className="h-3 w-24" />
                </div>
                <Bone className="hidden h-6 w-20 !rounded-full sm:block" />
                <Bone className="hidden h-6 w-16 !rounded-full sm:block" />
                <Bone className="h-8 w-28" />
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card space-y-4 p-5">
          <Bone className="h-5 w-32" />
          <Bone className="h-4 w-44" />
          <Bone className="h-10 w-full" />
          <Bone className="h-10 w-full" />
        </div>

        {/* Priority overview */}
        <div className="card space-y-5 p-5">
          <Bone className="h-5 w-36" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Bone className="h-3.5 w-full" />
              <Bone className="h-2 w-full !rounded-full" />
            </div>
          ))}
        </div>

        {/* Status overview */}
        <div className="card p-5 lg:col-span-2">
          <Bone className="h-5 w-44" />
          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <Bone className="size-40 !rounded-full" />
            <div className="w-full max-w-xs space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Bone key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The dashboard page                                                  */
/* ------------------------------------------------------------------ */
export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Loads stats and the 5 newest tasks at the same time (Promise.all = parallel requests)
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, tasksData] = await Promise.all([
        taskService.getStats(),
        taskService.getTasks({ limit: 5, sort: "newest" }),
      ]);
      setStats(statsData);
      setRecent(tasksData.tasks);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // NOTE: all hooks are above these early returns (React requires this)
  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  // `value` is a <CountUp /> so every number animates from 0
  const cards = [
    { label: "Total Tasks", value: <CountUp end={stats.total} />, icon: ListChecks, tint: "tint-purple" },
    { label: "Completed Tasks", value: <CountUp end={stats.status.completed} />, icon: CheckCircle2, tint: "tint-green" },
    { label: "Pending Tasks", value: <CountUp end={stats.status.pending} />, icon: Clock, tint: "tint-pink" },
    { label: "In Progress Tasks", value: <CountUp end={stats.status.inProgress} />, icon: Loader, tint: "tint-blue" },
    { label: "High Priority", value: <CountUp end={stats.priority.high} />, icon: Flag, tint: "tint-red" },
    { label: "Medium Priority", value: <CountUp end={stats.priority.medium} />, icon: Flag, tint: "tint-orange" },
    { label: "Low Priority", value: <CountUp end={stats.priority.low} />, icon: Flag, tint: "tint-teal" },
  ];

  const statusSegments = [
    { label: "Pending", value: stats.status.pending, color: "var(--pink)" },
    { label: "In Progress", value: stats.status.inProgress, color: "var(--blue)" },
    { label: "Completed", value: stats.status.completed, color: "var(--green)" },
  ];
  const prioritySegments = [
    { label: "High", value: stats.priority.high, bar: "bg-red" },
    { label: "Medium", value: stats.priority.medium, bar: "bg-orange" },
    { label: "Low", value: stats.priority.low, bar: "bg-teal" },
  ];

  return (
    <div className="space-y-6 pb-8">
      <Reveal>
        <h2 className="text-2xl font-bold">Hello, {user.name.split(" ")[0]} 👋</h2>
        <p className="mt-1 text-sm text-muted">Here is what's happening with your tasks.</p>
      </Reveal>

      {/* Stat cards appear one after another (60ms apart) */}
      <section aria-label="Task statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {cards.map((card, index) => (
          <Reveal key={card.label} delay={index * 60}>
            <StatCard {...card} />
          </Reveal>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent tasks */}
        <Reveal className="lg:col-span-2">
          <section className="card h-full">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h3 className="font-semibold">Recent Tasks</h3>
              <Link to="/tasks" className="text-sm font-medium text-accent hover:underline">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No tasks yet"
                text="Create your first task to see it here."
                action={
                  <Link to="/tasks/new" className="btn btn-primary">
                    <Plus size={16} /> Add New Task
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-line">
                {recent.map((task) => (
                  <li
                    key={task._id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-hover"
                  >
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="truncate font-medium">{task.title}</p>
                      <p className={`text-xs ${isOverdue(task) ? "text-pink-fg" : "text-muted"}`}>
                        {isOverdue(task) ? "Overdue · " : "Due · "}
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    <Link to={`/tasks/${task._id}`} className="btn btn-outline !h-8 !px-3">
                      <Eye size={14} /> View details
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Reveal>

        {/* Quick actions */}
        <Reveal delay={100}>
          <section className="card h-full p-5">
            <h3 className="font-semibold">Quick Actions</h3>
            <p className="mt-1 text-sm text-muted">Jump straight into your work.</p>
            <div className="mt-5 space-y-3">
              <Link to="/tasks/new" className="btn btn-primary w-full">
                <Plus size={16} /> Add New Task
              </Link>
              <Link to="/tasks" className="btn btn-outline w-full">
                <ListTodo size={16} /> View All Tasks
              </Link>
            </div>
          </section>
        </Reveal>

        {/* Priority overview: bars grow to real values when scrolled into view */}
        <Reveal>
          <section className="card h-full p-5">
            <h3 className="font-semibold">Priority Overview</h3>
            <div className="mt-5 space-y-4">
              {prioritySegments.map((s, index) => (
                <PriorityBar
                  key={s.label}
                  label={s.label}
                  value={s.value}
                  total={stats.total}
                  barClass={s.bar}
                  delay={index * 150}
                />
              ))}
            </div>
          </section>
        </Reveal>

        {/* Status overview: donut chart + legend */}
        <Reveal delay={100} className="lg:col-span-2">
          <section className="card h-full p-5">
            <h3 className="font-semibold">Task Status Overview</h3>
            <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
              <DonutChart segments={statusSegments} />
              <ul className="w-full max-w-xs space-y-3">
                {statusSegments.map((s) => (
                  <li key={s.label} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full" style={{ background: s.color }} /> {s.label}
                    </span>
                    <span className="font-semibold">{s.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}