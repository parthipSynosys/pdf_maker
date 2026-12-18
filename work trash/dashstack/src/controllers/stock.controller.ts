// ============================================================
// CONTROLLER: Product Stock
// ============================================================
import { stockItems } from "@/models/stock.model";

export function getStock() {
  return stockItems;
}

export function getStockSummary() {
  const total = stockItems.reduce((sum, s) => sum + s.quantity, 0);
  const belowReorder = stockItems.filter((s) => s.quantity < s.reorderLevel).length;
  const zero = stockItems.filter((s) => s.quantity === 0).length;
  return { total, belowReorder, zero, skus: stockItems.length };
}
