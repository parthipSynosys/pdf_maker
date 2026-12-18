// ============================================================
// CONTROLLER: Products
// ============================================================
import { products } from "@/models/products.model";
import { Product, ProductCategory } from "@/models/types";

export interface ProductQuery {
  search?: string;
  category?: ProductCategory | "All";
  page?: number;
  pageSize?: number;
}

export function getProducts(query: ProductQuery = {}) {
  const { search = "", category = "All", page = 1, pageSize = 8 } = query;

  let result: Product[] = products;

  if (search.trim()) {
    const s = search.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(s));
  }
  if (category !== "All") {
    result = result.filter((p) => p.category === category);
  }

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

export function getProductSummary() {
  const total = products.length;
  const inStock = products.filter((p) => p.status === "In Stock").length;
  const lowStock = products.filter((p) => p.status === "Low Stock").length;
  const outOfStock = products.filter((p) => p.status === "Out of Stock").length;
  return { total, inStock, lowStock, outOfStock };
}

export function getCategories(): (ProductCategory | "All")[] {
  return ["All", "Electronics", "Fashion", "Home", "Beauty", "Sports", "Toys"];
}
