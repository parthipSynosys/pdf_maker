"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import Card from "@/views/common/Card";
import { RevenuePoint } from "@/models/types";

export default function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-ink-900">Revenue</h3>
        <select className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-ink-700 focus:outline-none">
          <option>October</option>
          <option>November</option>
        </select>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FB923C" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#FB923C" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C084FC" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#C084FC" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF0F6" />
            <XAxis dataKey="x" tick={{ fontSize: 12, fill: "#A6ACC0" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#A6ACC0" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 24px rgba(29,33,48,0.12)" }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
            <Area type="monotone" dataKey="sales" name="Sales" stroke="#FB923C" strokeWidth={2} fill="url(#salesFill2)" />
            <Area type="monotone" dataKey="profit" name="Profit" stroke="#C084FC" strokeWidth={2} fill="url(#profitFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
