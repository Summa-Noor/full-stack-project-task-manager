/**
 * DonutChart.jsx
 * What: A small SVG donut chart (no chart library needed).
 * How: each segment is a circle whose visible part is set with `stroke-dasharray`
 *      (length of the colored arc) and rotated using `stroke-dashoffset`.
 * Colors are CSS variables, so the chart follows the Light/Dark theme.
 * Used by: pages/Dashboard.jsx (Task Status Overview)
 */
export default function DonutChart({ segments, size = 168, stroke = 18 }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  let used = 0; // how much of the circle is already drawn

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}>
      <circle cx={center} cy={center} r={radius} fill="none" strokeWidth={stroke} style={{ stroke: "var(--line)" }} />
      {total > 0 &&
        segments.map((s) => {
          const length = (s.value / total) * circumference;
          const circle = (
            <circle key={s.label} cx={center} cy={center} r={radius} fill="none" strokeWidth={stroke}
              strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-used}
              transform={`rotate(-90 ${center} ${center})`} style={{ stroke: s.color }} />
          );
          used += length;
          return circle;
        })}
      <text x={center} y={center - 2} textAnchor="middle" className="fill-fg font-heading text-3xl font-bold">{total}</text>
      <text x={center} y={center + 18} textAnchor="middle" className="fill-muted text-xs">Total tasks</text>
    </svg>
  );
}
