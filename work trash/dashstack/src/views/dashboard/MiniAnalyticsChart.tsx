"use client";

import { LineChart, Line, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import Card from "@/views/common/Card";

export default function MiniAnalyticsChart({ data }: { data: { year: string; a: number; b: number }[] }) {
  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold text-ink-900">Sales Analytics</h3>
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#A6ACC0" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: "none", boxShadow: "0 4px 24px rgba(29,33,48,0.12)" }} />
            <Line type="monotone" dataKey="a" stroke="#4A6CF7" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="b" stroke="#34D399" strokeWidth={2.5} strokeDasharray="4 3" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
