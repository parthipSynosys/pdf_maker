// ============================================================
// CONTROLLER: Orders
// ============================================================
import { orders } from "@/models/orders.model";
import { Order, OrderStatus, OrderType } from "@/models/types";

export interface OrderQuery {
  status?: OrderStatus | "All";
  type?: OrderType | "All";
  page?: number;
  pageSize?: number;
}

export function getOrders(query: OrderQuery = {}) {
  const { status = "All", type = "All", page = 1, pageSize = 9 } = query;

  let result: Order[] = orders;
  if (status !== "All") result = result.filter((o) => o.status === status);
  if (type !== "All") result = result.filter((o) => o.type === type);

  const total = result.length;
  const start = (page - 1) * pageSize;
  const pageItems = result.slice(start, start + pageSize);

  return {
    items: pageItems,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function getOrderStatuses(): (OrderStatus | "All")[] {
  return ["All", "Completed", "Processing", "Rejected", "On Hold", "In Transit"];
}

export function getOrderTypes(): (OrderType | "All")[] {
  return ["All", "Electric", "Book", "Medicine", "Mobile", "Watch", "Fashion"];
}
