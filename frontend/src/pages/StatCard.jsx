/**
 * StatCard.jsx
 * What: One dashboard statistic card (icon + label + number).
 * Responsive: smaller icon, padding and number on phones; the label wraps onto
 *             2 lines instead of being cut off ("Completed Tasks" stays readable).
 * Defaults: icon, label and value have safe defaults, so the component also renders
 *           on its own (for example in a previewer) without crashing.
 * Used by: pages/Dashboard.jsx
 */
import { ListChecks } from "lucide-react";

export default function StatCard({
  icon: Icon = ListChecks,
  label = "Total Tasks",
  value = 0,
  tint = "tint-purple",
  className = "",
}) {
  return (
    <div
      className={`card flex h-24 items-center gap-3 p-3.5 transition hover:-translate-y-0.5 hover:border-accent/40 sm:h-28 sm:gap-4 sm:p-5 ${className}`}
    >
      {/* Icon tile: 40px on phones, 48px from the "sm" breakpoint up */}
      <div className={`${tint} flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12`}>
        <Icon className="size-[18px] sm:size-[22px]" aria-hidden="true" />
      </div>

      {/* min-w-0 + flex-1 let the text use ALL remaining width and wrap properly */}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs leading-tight text-muted sm:text-sm">{label}</p>
        <p className="font-heading text-2xl leading-tight font-bold sm:text-3xl">{value}</p>
      </div>
    </div>
  );
}
