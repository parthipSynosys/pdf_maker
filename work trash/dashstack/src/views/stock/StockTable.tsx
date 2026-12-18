import Card from "@/views/common/Card";
import { StockItem } from "@/models/types";
import { cn } from "@/lib/utils";

export default function StockTable({ items }: { items: StockItem[] }) {
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-surface text-xs uppercase tracking-wide text-ink-300">
              <th className="px-6 py-3 font-semibold">Product</th>
              <th className="px-6 py-3 font-semibold">SKU</th>
              <th className="px-6 py-3 font-semibold">Category</th>
              <th className="px-6 py-3 font-semibold">Warehouse</th>
              <th className="px-6 py-3 font-semibold">Quantity</th>
              <th className="px-6 py-3 font-semibold">Updated</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => {
              const low = s.quantity < s.reorderLevel;
              const out = s.quantity === 0;
              return (
                <tr key={s.id} className="border-b border-surface hover:bg-surface/60">
                  <td className="flex items-center gap-3 px-6 py-4 font-medium text-ink-900">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-lg">{s.image}</span>
                    {s.productName}
                  </td>
                  <td className="px-6 py-4 text-ink-500">{s.sku}</td>
                  <td className="px-6 py-4 text-ink-500">{s.category}</td>
                  <td className="px-6 py-4 text-ink-500">{s.warehouse}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-surface">
                        <div
                          className={cn("h-full rounded-full", out ? "bg-rose-500" : low ? "bg-amber-500" : "bg-emerald-500")}
                          style={{ width: `${Math.min(100, (s.quantity / 300) * 100)}%` }}
                        />
                      </div>
                      <span className={cn("text-xs font-semibold", out ? "text-rose-500" : low ? "text-amber-500" : "text-emerald-600")}>
                        {s.quantity}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-ink-500">{s.updatedAt}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
