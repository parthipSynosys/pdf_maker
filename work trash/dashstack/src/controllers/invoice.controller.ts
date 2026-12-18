// ============================================================
// CONTROLLER: Invoice
// ============================================================
import { invoice } from "@/models/invoice.model";

export function getInvoice() {
  const items = invoice.items.map((item) => ({
    ...item,
    totalCost: item.quantity * item.baseCost,
  }));
  const total = items.reduce((sum, i) => sum + i.totalCost, 0);
  return { ...invoice, items, total };
}
