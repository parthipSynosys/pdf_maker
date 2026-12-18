import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  Delivered: "bg-emerald-50 text-emerald-600",
  Completed: "bg-emerald-50 text-emerald-600",
  Active: "bg-emerald-50 text-emerald-600",
  "In Stock": "bg-emerald-50 text-emerald-600",

  Processing: "bg-violet-50 text-violet-600",
  "In Transit": "bg-violet-50 text-violet-600",

  Rejected: "bg-rose-50 text-rose-600",
  Cancelled: "bg-rose-50 text-rose-600",
  "Out of Stock": "bg-rose-50 text-rose-600",

  "On Hold": "bg-amber-50 text-amber-600",
  "Low Stock": "bg-amber-50 text-amber-600",
  Pending: "bg-amber-50 text-amber-600",
  Away: "bg-amber-50 text-amber-600",

  Offline: "bg-slate-100 text-slate-500",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        styles[status] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {status}
    </span>
  );
}
