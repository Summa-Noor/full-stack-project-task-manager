/**
 * FormControls.jsx
 * What: Custom form controls shared across the app:
 *       - Select      : styled dropdown (replaces the browser's native <select>)
 *       - DatePicker  : styled calendar (replaces <input type="date">)
 *       - PasswordInput : password field with a show/hide (eye) button
 * Why: The native dropdown list, arrow and calendar are drawn by the operating system
 *      and cannot be styled. These follow our Light/Dark theme and look identical
 *      on every device.
 * Used by: components/TaskForm.jsx (Status, Priority, Due date)
 *          pages/Login.jsx and pages/Signup.jsx (PasswordInput)
 *          pages/Tasks.jsx (status, priority and sort filters)
 */

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Check, CalendarDays, Eye, EyeOff } from "lucide-react";
import { formatDate } from "../utils/format.js";

// Small colored dots shown next to each option (same colors as the badges)
export const STATUS_DOTS = { Pending: "bg-pink", "In Progress": "bg-blue", Completed: "bg-green" };
export const PRIORITY_DOTS = { Low: "bg-teal", Medium: "bg-orange", High: "bg-red" };

/* ------------------------------------------------------------------ */
/* Helper hook: close a popup when the user clicks outside of it       */
/* ------------------------------------------------------------------ */
function useClickOutside(ref, handler, active) {
  useEffect(() => {
    if (!active) return; // only listen while the popup is open

    const onPointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler();
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [ref, handler, active]);
}

/* ------------------------------------------------------------------ */
/* Select                                                              */
/* options: ["A", "B"]  OR  [{ value: "", label: "All" }, ...]         */
/* Keyboard: Arrow Up/Down, Home/End, Enter/Space to choose, Esc close */
/* ------------------------------------------------------------------ */
export function Select({ id, value, options, onChange, dotClasses = {}, error, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0); // option highlighted by keyboard/mouse
  const wrapperRef = useRef(null);

  // Accept plain strings or { value, label } objects
  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const selectedIndex = Math.max(0, items.findIndex((item) => item.value === value));
  const selectedItem = items[selectedIndex];

  useClickOutside(wrapperRef, () => setOpen(false), open);

  // Opening the list highlights the currently selected option
  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (item) => {
    onChange(item.value);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    // When closed, these keys open the list
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    // When open, they move through the options
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % items.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(items.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(items[activeIndex]);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      {/* The closed field: label on the left, arrow on the right INSIDE the padding */}
      <button
        type="button"
        id={id}
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`input flex cursor-pointer items-center justify-between gap-2 text-left ${
          error ? "input-error" : ""
        } ${open ? "!border-accent ring-2 ring-accent/25" : ""}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {dotClasses[selectedItem.value] && (
            <span className={`size-2 shrink-0 rounded-full ${dotClasses[selectedItem.value]}`} />
          )}
          <span className="truncate">{selectedItem.label}</span>
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* The options list */}
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="page-enter absolute top-full right-0 left-0 z-30 mt-1.5 min-w-max rounded-xl border border-line bg-surface p-1 shadow-lg"
        >
          {items.map((item, index) => {
            const selected = item.value === value;
            const active = index === activeIndex;
            return (
              <li
                key={item.value || item.label}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={selected}
                onClick={() => choose(item)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex h-9 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-sm whitespace-nowrap transition-colors ${
                  selected ? "tint-purple font-medium" : active ? "bg-hover" : ""
                }`}
              >
                <span className="flex items-center gap-2">
                  {dotClasses[item.value] && <span className={`size-2 rounded-full ${dotClasses[item.value]}`} />}
                  {item.label}
                </span>
                {selected && <Check size={15} aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DatePicker                                                          */
/* Value is a plain "YYYY-MM-DD" string (or "" = no date), so there    */
/* are no timezone surprises.                                          */
/* ------------------------------------------------------------------ */
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const pad = (n) => String(n).padStart(2, "0");
const toISO = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`; // month is 0-11
const parseISO = (iso) => {
  const [year, month] = iso.split("-").map(Number);
  return { year, month: month - 1 };
};
const todayISO = () => {
  const now = new Date();
  return toISO(now.getFullYear(), now.getMonth(), now.getDate());
};

export function DatePicker({ id, value, onChange, error }) {
  const [open, setOpen] = useState(false);
  // The month currently shown in the calendar (different from the selected date)
  const [view, setView] = useState(() => parseISO(value || todayISO()));
  const wrapperRef = useRef(null);

  useClickOutside(wrapperRef, () => setOpen(false), open);

  // Opening the calendar jumps to the selected date's month (or this month)
  const openCalendar = () => {
    setView(parseISO(value || todayISO()));
    setOpen(true);
  };

  // Go to the previous (-1) or next (+1) month. `new Date` handles year changes for us.
  const shiftMonth = (delta) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const choose = (iso) => {
    onChange(iso);
    setOpen(false);
  };

  // Build the grid: empty cells before day 1, then 1..daysInMonth
  const firstWeekday = new Date(view.year, view.month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const today = todayISO();

  return (
    <div className="relative" ref={wrapperRef} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {/* The closed field */}
      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openCalendar())}
        className={`input flex cursor-pointer items-center justify-between gap-2 text-left ${
          error ? "input-error" : ""
        } ${open ? "!border-accent ring-2 ring-accent/25" : ""}`}
      >
        <span className={`truncate ${value ? "" : "text-muted"}`}>{value ? formatDate(value) : "Select date"}</span>
        <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-muted" />
      </button>

      {/* The calendar popup */}
      {open && (
        <div
          role="dialog"
          aria-label="Choose due date"
          className="page-enter absolute top-full right-0 z-30 mt-1.5 w-72 max-w-[calc(100vw-3rem)] rounded-xl border border-line bg-surface p-3 shadow-lg"
        >
          {/* Month navigation */}
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className="icon-btn !size-8" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={17} />
            </button>
            <p className="text-sm font-semibold" aria-live="polite">
              {monthLabel}
            </p>
            <button type="button" className="icon-btn !size-8" onClick={() => shiftMonth(1)} aria-label="Next month">
              <ChevronRight size={17} />
            </button>
          </div>

          {/* Weekday names */}
          <div className="grid grid-cols-7 text-center text-xs font-medium text-muted">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1.5">
                {d}
              </span>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, index) => {
              if (day === null) return <span key={`blank-${index}`} />;
              const iso = toISO(view.year, view.month, day);
              const selected = iso === value;
              const isToday = iso === today;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => choose(iso)}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  className={`h-9 cursor-pointer rounded-lg text-sm transition-colors ${
                    selected
                      ? "bg-primary font-semibold text-on-primary"
                      : `hover:bg-hover ${isToday ? "border border-accent font-semibold text-accent" : ""}`
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer shortcuts */}
          <div className="mt-2 flex justify-between border-t border-line pt-2 text-sm">
            <button
              type="button"
              className="cursor-pointer rounded-md px-2 py-1 text-muted hover:bg-hover hover:text-fg"
              onClick={() => choose("")}
            >
              Clear
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-md px-2 py-1 font-medium text-accent hover:bg-hover"
              onClick={() => choose(today)}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PasswordInput                                                       */
/* A normal password field + an eye button that switches the input    */
/* between type="password" (dots) and type="text" (readable).         */
/* ------------------------------------------------------------------ */
export function PasswordInput({ id, name, value, onChange, error, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`input !pr-11 ${error ? "input-error" : ""}`} /* extra right padding so text never hides under the eye */
      />
      <button
        type="button" /* "button" so clicking the eye never submits the form */
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="icon-btn absolute top-1/2 right-1 !size-8 -translate-y-1/2"
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
