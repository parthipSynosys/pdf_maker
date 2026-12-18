// ============================================================
// CONTROLLER: Dashboard
// Orchestrates model data for the Dashboard view. In a real
// backend this is where you'd query a DB / call an API and
// shape the result. Views never import models directly.
// ============================================================
import {
  statCards, salesDetails, revenueDetails, dealsDetails,
  customerStats, featuredProducts, salesAnalytics,
} from "@/models/dashboard.model";

export function getDashboardData() {
  return {
    stats: statCards,
    sales: salesDetails,
    revenue: revenueDetails,
    deals: dealsDetails,
    customers: customerStats,
    featured: featuredProducts,
    analytics: salesAnalytics,
  };
}
