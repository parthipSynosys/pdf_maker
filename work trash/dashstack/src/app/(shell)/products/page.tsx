import { getCategories, getProductSummary } from "@/controllers/products.controller";
import PageHeader from "@/views/common/PageHeader";
import Card from "@/views/common/Card";
import ProductsClient from "@/views/products/ProductsClient";

export default function ProductsPage() {
  const categories = getCategories();
  const summary = getProductSummary();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Products" subtitle="Browse, search and manage your product catalog." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <p className="text-sm text-ink-300">Total Products</p>
          <p className="mt-1 text-xl font-bold text-ink-900">{summary.total}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">In Stock</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">{summary.inStock}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">Low Stock</p>
          <p className="mt-1 text-xl font-bold text-amber-600">{summary.lowStock}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-300">Out of Stock</p>
          <p className="mt-1 text-xl font-bold text-rose-600">{summary.outOfStock}</p>
        </Card>
      </div>

      <ProductsClient categories={categories} />
    </div>
  );
}
