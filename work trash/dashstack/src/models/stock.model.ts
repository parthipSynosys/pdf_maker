// ============================================================
// MODEL: Product Stock demo data
// ============================================================
import { StockItem, ProductCategory } from "./types";
import { products } from "./products.model";

const warehouses = ["Warehouse A - NY","Warehouse B - CA","Warehouse C - TX","Warehouse D - IL"];

export const stockItems: StockItem[] = products.map((p, i) => ({
  id: `SK-${2000 + i}`,
  productName: p.name,
  image: p.image,
  sku: `SKU-${p.id}`,
  category: p.category as ProductCategory,
  quantity: p.stock,
  reorderLevel: 20,
  warehouse: warehouses[i % warehouses.length],
  updatedAt: `${(i % 28) + 1} Sep 2026`,
}));
