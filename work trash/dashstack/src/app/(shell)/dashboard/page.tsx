import { getDashboardData } from "@/controllers/dashboard.controller";
import PageHeader from "@/views/common/PageHeader";
import StatCards from "@/views/dashboard/StatCards";
import SalesChart from "@/views/dashboard/SalesChart";
import RevenueChart from "@/views/dashboard/RevenueChart";
import DealsTable from "@/views/dashboard/DealsTable";
import CustomersWidget from "@/views/dashboard/CustomersWidget";
import FeaturedProductWidget from "@/views/dashboard/FeaturedProductWidget";
import MiniAnalyticsChart from "@/views/dashboard/MiniAnalyticsChart";

export default function DashboardPage() {
  // Controller fetches + shapes demo data — page stays a thin composition layer
  const { stats, sales, revenue, deals, customers, featured, analytics } = getDashboardData();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard" subtitle="Welcome back, here's what's happening today." />

      <StatCards stats={stats} />

      <SalesChart data={sales} />

      <DealsTable deals={deals} />

      <RevenueChart data={revenue} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <CustomersWidget data={customers} />
        <FeaturedProductWidget items={featured} />
        <MiniAnalyticsChart data={analytics} />
      </div>
    </div>
  );
}
