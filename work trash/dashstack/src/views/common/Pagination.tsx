"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  onChange,
  total,
  pageSize,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  total?: number;
  pageSize?: number;
}) {
  const start = total && pageSize ? (page - 1) * pageSize + 1 : undefined;
  const end = total && pageSize ? Math.min(page * pageSize, total) : undefined;

  return (
    <div className="flex items-center justify-between pt-4">
      {total !== undefined ? (
        <p className="text-sm text-ink-300">
          Showing {String(start).padStart(2, "0")}-{String(end).padStart(2, "0")} of {total}
        </p>
      ) : <span />}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-ink-700 disabled:opacity-40 hover:enabled:bg-surface"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <button
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-ink-700 disabled:opacity-40 hover:enabled:bg-surface"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
