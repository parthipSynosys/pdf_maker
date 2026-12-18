import { Users, Package, LineChart, Clock, ArrowUp, ArrowDown } from "lucide-react";
import Card from "@/views/common/Card";
import { StatCard } from "@/models/types";
import { cn } from "@/lib/utils";

const iconMap = {
  users: { Icon: Users, bg: "bg-indigo-100", fg: "text-indigo-600" },
  orders: { Icon: Package, bg: "bg-amber-100", fg: "text-amber-600" },
  sales: { Icon: LineChart, bg: "bg-emerald-100", fg: "text-emerald-600" },
  pending: { Icon: Clock, bg: "bg-rose-100", fg: "text-rose-600" },
};

export default function StatCards({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const { Icon, bg, fg } = iconMap[stat.icon];
        const positive = stat.change >= 0;
        return (
          <Card key={stat.id} className="transition-transform hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-ink-300">{stat.label}</p>
                <p className="mt-2 text-2xl font-bold text-ink-900">{stat.value}</p>
              </div>
              <div className={cn("flex h-11 w-11 items-center justify-center rounded-full", bg)}>
                <Icon size={20} className={fg} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium">
              <span className={cn("flex items-center gap-0.5", positive ? "text-emerald-500" : "text-rose-500")}>
                {positive ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                {Math.abs(stat.change)}%
              </span>
              <span className="text-ink-300">{stat.changeLabel}</span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
