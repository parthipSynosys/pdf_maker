// ============================================================
// MODELS: Type definitions (the "shape" of every domain entity)
// ============================================================

export interface StatCard {
  id: string;
  label: string;
  value: string;
  change: number; // positive or negative percentage
  changeLabel: string;
  icon: "users" | "orders" | "sales" | "pending";
}

export interface SalesPoint {
  x: string;
  value: number;
}

export interface RevenuePoint {
  x: string;
  sales: number;
  profit: number;
}

export type DealStatus = "Delivered" | "Processing" | "Cancelled" | "Pending";

export interface Deal {
  id: string;
  productName: string;
  productImage: string;
  location: string;
  dateTime: string;
  piece: number;
  amount: number;
  status: DealStatus;
}

export interface Customer {
  newCustomers: number;
  repeated: number;
}

export interface FeaturedProduct {
  name: string;
  price: number;
  image: string;
}

export type ProductCategory =
  | "Electronics"
  | "Fashion"
  | "Home"
  | "Beauty"
  | "Sports"
  | "Toys";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  image: string;
  price: number;
  stock: number;
  sold: number;
  rating: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

export type OrderType =
  | "Electric"
  | "Book"
  | "Medicine"
  | "Mobile"
  | "Watch"
  | "Fashion";

export type OrderStatus =
  | "Completed"
  | "Processing"
  | "Rejected"
  | "On Hold"
  | "In Transit";

export interface Order {
  id: string;
  name: string;
  avatar: string;
  address: string;
  date: string;
  type: OrderType;
  status: OrderStatus;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  email: string;
  phone: string;
  department: string;
  status: "Active" | "Away" | "Offline";
  tasksCompleted: number;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  baseCost: number;
}

export interface Invoice {
  id: string;
  invoiceFrom: { name: string; address: string };
  invoiceTo: { name: string; address: string };
  invoiceDate: string;
  dueDate: string;
  items: InvoiceItem[];
}

export interface Mail {
  id: string;
  sender: string;
  avatar: string;
  subject: string;
  preview: string;
  label?: "Primary" | "Social" | "Work" | "Friends";
  time: string;
  starred: boolean;
  read: boolean;
}

export interface StockItem {
  id: string;
  productName: string;
  image: string;
  sku: string;
  category: ProductCategory;
  quantity: number;
  reorderLevel: number;
  warehouse: string;
  updatedAt: string;
}

export interface TableRow {
  id: string;
  company: string;
  contact: string;
  email: string;
  country: string;
  revenue: number;
  employees: number;
}
