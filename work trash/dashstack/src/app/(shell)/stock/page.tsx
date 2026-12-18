import { getStock, getStockSummary } from "@/controllers/stock.controller";
import PageHeader from "@/views/common/PageHeader";
import Card from "@/views/common/Card";
import StockTable from "@/views/stock/StockTable";
import { formatNumber } from "@/lib/utils";

export default function StockPage() {
  const items = getStock();
  const summary = getStockSummary();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Product Stock" subtitle="Monitor inventory levels across all warehouses." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <p className="text-sm text-ink-300">Total Units</p>
          <p className="mt-1 text-xl font-bold text-ink-900">{formatNumber(summary.total)}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">SKUs Tracked</p>
          <p className="mt-1 text-xl font-bold text-ink-900">{summary.skus}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">Below Reorder Level</p>
          <p className="mt-1 text-xl font-bold text-amber-600">{summary.belowReorder}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">Out of Stock</p>
          <p className="mt-1 text-xl font-bold text-rose-600">{summary.zero}</p>
        </Card>
      </div>

      <StockTable items={items} />
    </div>
  );
}
