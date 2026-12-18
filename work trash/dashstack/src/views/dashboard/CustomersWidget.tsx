"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import Card from "@/views/common/Card";
import { Customer } from "@/models/types";
import { formatNumber } from "@/lib/utils";

export default function CustomersWidget({ data }: { data: Customer }) {
  const chartData = [
    { name: "New", value: data.newCustomers },
    { name: "Repeated", value: data.repeated },
  ];
  const colors = ["#4A6CF7", "#C7CDFE"];

  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold text-ink-900">Customers</h3>
      <div className="mx-auto h-40 w-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chartData} dataKey="value" innerRadius={55} outerRadius={70} startAngle={90} endAngle={450}>
              {chartData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex items-center justify-center gap-8">
        <div className="text-center">
          <p className="text-xl font-bold text-ink-900">{formatNumber(data.newCustomers)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-300">
            <span className="h-2 w-2 rounded-full bg-primary-500" /> New Customers
          </p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-ink-900">{formatNumber(data.repeated)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-300">
            <span className="h-2 w-2 rounded-full bg-primary-200" /> Repeated
          </p>
        </div>
      </div>
    </Card>
  );
}
