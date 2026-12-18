import { Mail, Phone } from "lucide-react";
import Card from "@/views/common/Card";
import StatusBadge from "@/views/common/StatusBadge";
import { TeamMember } from "@/models/types";

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <Card className="flex flex-col items-center text-center transition-transform hover:-translate-y-1">
      <div className="relative">
        <img src={member.avatar} alt={member.name} className="h-20 w-20 rounded-full object-cover ring-4 ring-primary-50" />
        <span
          className={`absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full ring-2 ring-white ${
            member.status === "Active" ? "bg-emerald-500" : member.status === "Away" ? "bg-amber-500" : "bg-slate-300"
          }`}
        />
      </div>
      <p className="mt-3 font-semibold text-ink-900">{member.name}</p>
      <p className="text-sm text-ink-300">{member.role}</p>
      <div className="mt-2"><StatusBadge status={member.status} /></div>

      <div className="mt-4 w-full space-y-1.5 border-t border-surface pt-4 text-left text-xs text-ink-500">
        <p className="flex items-center gap-2 truncate"><Mail size={13} className="shrink-0 text-ink-300" /> {member.email}</p>
        <p className="flex items-center gap-2"><Phone size={13} className="shrink-0 text-ink-300" /> {member.phone}</p>
      </div>

      <div className="mt-4 w-full">
        <div className="flex justify-between text-xs text-ink-300">
          <span>Tasks Completed</span><span>{member.tasksCompleted}%</span>
        </div>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface">
          <div className="h-full rounded-full bg-primary-500" style={{ width: `${member.tasksCompleted}%` }} />
        </div>
      </div>
    </Card>
  );
}
