// ============================================================
// MODEL: Dashboard demo data (stats, charts, deals, customers)
// In a real app this file would be replaced by DB queries / API
// calls. Everything else (controllers, views) stays unchanged.
// ============================================================
import { StatCard, SalesPoint, RevenuePoint, Deal, Customer, FeaturedProduct } from "./types";

export const statCards: StatCard[] = [
  { id: "1", label: "Total User", value: "40,689", change: 8.5, changeLabel: "Up from yesterday", icon: "users" },
  { id: "2", label: "Total Order", value: "10,293", change: 1.3, changeLabel: "Up from past week", icon: "orders" },
  { id: "3", label: "Total Sales", value: "$89,000", change: -4.3, changeLabel: "Down from yesterday", icon: "sales" },
  { id: "4", label: "Total Pending", value: "2,040", change: 1.8, changeLabel: "Up from yesterday", icon: "pending" },
];

export const salesDetails: SalesPoint[] = [
  "5k","10k","15k","20k","25k","30k","35k","40k","45k","50k","55k","60k"
].map((x, i) => ({
  x,
  value: [32,38,45,42,63,90,58,48,55,72,95,88,96,80,84,20,25,60,62,97,90,88,100,78,82,66,74][i % 20] ?? 40 + (i * 7) % 60,
}));

export const revenueDetails: RevenuePoint[] = [
  "5k","10k","15k","20k","25k","30k","35k","40k","45k","50k","55k","60k"
].map((x, i) => ({
  x,
  sales: [35, 60, 45, 55, 50, 92, 60, 48, 65, 55, 48, 88][i],
  profit: [65, 90, 45, 40, 55, 35, 78, 45, 62, 40, 60, 95][i],
}));

export const dealsDetails: Deal[] = [
  { id: "1", productName: "Apple Watch", productImage: "⌚", location: "6096 Marjolaine Landing", dateTime: "12.09.2026 - 12.53 PM", piece: 423, amount: 34295, status: "Delivered" },
  { id: "2", productName: "Bluetooth Speaker", productImage: "🔊", location: "3517 W. Gray St. Utica", dateTime: "12.09.2026 - 02.20 PM", piece: 302, amount: 17890, status: "Processing" },
  { id: "3", productName: "MacBook Pro", productImage: "💻", location: "2118 Thornridge Cir.", dateTime: "11.09.2026 - 09.10 AM", piece: 120, amount: 156000, status: "Delivered" },
  { id: "4", productName: "Sneakers", productImage: "👟", location: "8080 Railroad St.", dateTime: "10.09.2026 - 04.44 PM", piece: 512, amount: 24576, status: "Cancelled" },
  { id: "5", productName: "Sunglasses", productImage: "🕶️", location: "4517 Washington Ave.", dateTime: "09.09.2026 - 11.05 AM", piece: 245, amount: 9800, status: "Pending" },
];

export const customerStats: Customer = { newCustomers: 34249, repeated: 1420 };

export const featuredProducts: FeaturedProduct[] = [
  { name: "Beats Headphone 2026", price: 89, image: "🎧" },
  { name: "Apple Watch Ultra", price: 799, image: "⌚" },
  { name: "Sony WH-1000XM6", price: 349, image: "🎶" },
];

export const salesAnalytics = [2015,2016,2017,2018,2026].map((year, i) => ({
  year: String(year),
  a: [10, 55, 40, 30, 95][i],
  b: [5, 35, 25, 15, 85][i],
}));
