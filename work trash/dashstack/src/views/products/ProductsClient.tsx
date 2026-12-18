"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ProductCard from "./ProductCard";
import Pagination from "@/views/common/Pagination";
import { ProductCategory } from "@/models/types";
import { getProducts } from "@/controllers/products.controller";

const PAGE_SIZE = 8;

export default function ProductsClient({
  categories,
}: {
  categories: (ProductCategory | "All")[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProductCategory | "All">("All");
  const [page, setPage] = useState(1);

  // In a real app this filtering would happen server-side via the controller.
  // Here we call the same controller function client-side against demo data.
  const { items, total, totalPages } = useMemo(
    () => getProducts({ search, category, page, pageSize: PAGE_SIZE }),
    [search, category, page]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full max-w-sm items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-soft">
          <Search size={16} className="text-ink-300" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => { setCategory(c); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                category === c ? "bg-primary-500 text-white" : "bg-white text-ink-500 hover:bg-primary-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center text-ink-300 shadow-card">
          No products match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  );
}
