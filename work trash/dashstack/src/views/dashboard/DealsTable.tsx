import Card from "@/views/common/Card";
import StatusBadge from "@/views/common/StatusBadge";
import { Deal } from "@/models/types";
import { formatCurrency } from "@/lib/utils";

export default function DealsTable({ deals }: { deals: Deal[] }) {
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex items-center justify-between p-5 md:p-6 pb-0">
        <h3 className="text-lg font-bold text-ink-900">Deals Details</h3>
        <select className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-ink-700 focus:outline-none">
          <option>October</option>
          <option>November</option>
        </select>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-ink-300">
              <th className="px-6 py-3 font-semibold">Product Name</th>
              <th className="px-6 py-3 font-semibold">Location</th>
              <th className="px-6 py-3 font-semibold">Date - Time</th>
              <th className="px-6 py-3 font-semibold">Piece</th>
              <th className="px-6 py-3 font-semibold">Amount</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id} className="border-t border-surface hover:bg-surface/60">
                <td className="flex items-center gap-3 px-6 py-4 font-medium text-ink-900">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-lg">
                    {d.productImage}
                  </span>
                  {d.productName}
                </td>
                <td className="px-6 py-4 text-ink-500">{d.location}</td>
                <td className="px-6 py-4 text-ink-500">{d.dateTime}</td>
                <td className="px-6 py-4 text-ink-500">{d.piece}</td>
                <td className="px-6 py-4 font-medium text-ink-900">{formatCurrency(d.amount)}</td>
                <td className="px-6 py-4"><StatusBadge status={d.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
