/**
 * Badges.jsx
 * What: Colored pills for task status and priority.
 * Note: each badge shows TEXT as well as color, so it is accessible to color-blind users.
 */
import { Flag } from "lucide-react";
import { STATUS_TINT, PRIORITY_TINT } from "../utils/format.js";

export const StatusBadge = ({ status }) => <span className={`badge ${STATUS_TINT[status]}`}>{status}</span>;

export const PriorityBadge = ({ priority }) => (
  <span className={`badge ${PRIORITY_TINT[priority]}`}>
    <Flag size={11} aria-hidden="true" />
    {priority}
  </span>
);
