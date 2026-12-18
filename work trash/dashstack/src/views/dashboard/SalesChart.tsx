"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import Card from "@/views/common/Card";
import { SalesPoint } from "@/models/types";

export default function SalesChart({ data }: { data: SalesPoint[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-ink-900">Sales Details</h3>
        <select className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-ink-700 focus:outline-none">
          <option>October</option>
          <option>November</option>
          <option>December</option>
        </select>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4A6CF7" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#4A6CF7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF0F6" />
            <XAxis dataKey="x" tick={{ fontSize: 12, fill: "#A6ACC0" }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12, fill: "#A6ACC0" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 24px rgba(29,33,48,0.12)" }}
              labelStyle={{ color: "#1D2130", fontWeight: 600 }}
            />
            <Area type="monotone" dataKey="value" stroke="#4A6CF7" strokeWidth={2.5} fill="url(#salesFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
