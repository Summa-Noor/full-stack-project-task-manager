/**
 * Pagination.jsx
 * What: "Showing 1-10 of 42" + Previous / Next buttons.
 * Uses the `pagination` object returned by the backend (page, totalPages, hasNextPage ...).
 * Used by: pages/Tasks.jsx
 */
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  const { page, limit, totalRecords, totalPages, hasPrevPage, hasNextPage, prevPage, nextPage } = pagination;
  if (totalRecords === 0) return null;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalRecords);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
      <p className="text-muted">Showing {start}–{end} of {totalRecords} tasks</p>
      <div className="flex items-center gap-2">
        <button className="btn btn-outline !h-9 !px-3" disabled={!hasPrevPage} onClick={() => onPageChange(prevPage)}>
          <ChevronLeft size={16} /> Previous
        </button>
        <span className="px-2 text-muted">Page {page} of {totalPages}</span>
        <button className="btn btn-outline !h-9 !px-3" disabled={!hasNextPage} onClick={() => onPageChange(nextPage)}>
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
