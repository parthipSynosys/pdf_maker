import { getOrderStatuses, getOrderTypes } from "@/controllers/orders.controller";
import PageHeader from "@/views/common/PageHeader";
import OrdersClient from "@/views/orders/OrdersClient";

export default function OrdersPage() {
  const statuses = getOrderStatuses();
  const types = getOrderTypes();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Order Lists" subtitle="Track and manage every customer order in one place." />
      <OrdersClient statuses={statuses} types={types} />
    </div>
  );
}
