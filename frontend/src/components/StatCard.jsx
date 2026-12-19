/**
 * StatCard.jsx
 * What: One dashboard statistic card (icon + label + number).
 * Used by: pages/Dashboard.jsx
 */
export default function StatCard({ icon: Icon, label, value, tint = "tint-purple", className = "" }) {
  return (
    <div className={`card flex h-28 items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-accent/40 ${className}`}>
      <div className={`${tint} flex size-12 shrink-0 items-center justify-center rounded-xl`}>
        <Icon size={22} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted">{label}</p>
        <p className="font-heading text-3xl leading-tight font-bold">{value}</p>
      </div>
    </div>
  );
}
