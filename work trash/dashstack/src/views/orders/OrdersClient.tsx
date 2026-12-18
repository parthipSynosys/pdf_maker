"use client";

import { useMemo, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import Card from "@/views/common/Card";
import StatusBadge from "@/views/common/StatusBadge";
import Pagination from "@/views/common/Pagination";
import { OrderStatus, OrderType } from "@/models/types";
import { getOrders } from "@/controllers/orders.controller";

const PAGE_SIZE = 9;

export default function OrdersClient({
  statuses,
  types,
}: {
  statuses: (OrderStatus | "All")[];
  types: (OrderType | "All")[];
}) {
  const [status, setStatus] = useState<OrderStatus | "All">("All");
  const [type, setType] = useState<OrderType | "All">("All");
  const [page, setPage] = useState(1);

  const { items, total, totalPages } = useMemo(
    () => getOrders({ status, type, page, pageSize: PAGE_SIZE }),
    [status, type, page]
  );

  const reset = () => { setStatus("All"); setType("All"); setPage(1); };

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-5 md:p-6">
        <div className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm font-medium text-ink-500">
          <SlidersHorizontal size={16} /> Filter By
        </div>

        <select
          value={type}
          onChange={(e) => { setType(e.target.value as OrderType | "All"); setPage(1); }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-ink-700 focus:outline-none"
        >
          {types.map((t) => <option key={t} value={t}>{t === "All" ? "Order Type" : t}</option>)}
        </select>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value as OrderStatus | "All"); setPage(1); }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-ink-700 focus:outline-none"
        >
          {statuses.map((s) => <option key={s} value={s}>{s === "All" ? "Order Status" : s}</option>)}
        </select>

        <button onClick={reset} className="ml-auto flex items-center gap-1.5 text-sm font-medium text-primary-500 hover:text-primary-600">
          <RotateCcw size={14} /> Reset Filter
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-y border-surface text-xs uppercase tracking-wide text-ink-300">
              <th className="px-6 py-3 font-semibold">ID</th>
              <th className="px-6 py-3 font-semibold">Name</th>
              <th className="px-6 py-3 font-semibold">Address</th>
              <th className="px-6 py-3 font-semibold">Date</th>
              <th className="px-6 py-3 font-semibold">Type</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr key={o.id} className="border-b border-surface hover:bg-surface/60">
                <td className="px-6 py-4 text-ink-500">{o.id}</td>
                <td className="flex items-center gap-3 px-6 py-4 font-medium text-ink-900">
                  <img src={o.avatar} alt={o.name} className="h-8 w-8 rounded-full object-cover" />
                  {o.name}
                </td>
                <td className="px-6 py-4 text-ink-500">{o.address}</td>
                <td className="px-6 py-4 text-ink-500">{o.date}</td>
                <td className="px-6 py-4 text-ink-500">{o.type}</td>
                <td className="px-6 py-4"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-ink-300">No orders match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 pb-5 md:px-6 md:pb-6">
        <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>
    </Card>
  );
}
