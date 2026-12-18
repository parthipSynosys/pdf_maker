import { getTeam, getTeamSummary } from "@/controllers/team.controller";
import PageHeader from "@/views/common/PageHeader";
import Card from "@/views/common/Card";
import TeamCard from "@/views/team/TeamCard";

export default function TeamPage() {
  const team = getTeam();
  const summary = getTeamSummary();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Team" subtitle="Everyone contributing to DashStack, at a glance." />

      <div className="grid grid-cols-3 gap-4">
        <Card><p className="text-sm text-ink-300">Team Members</p><p className="mt-1 text-xl font-bold text-ink-900">{summary.total}</p></Card>
        <Card><p className="text-sm text-ink-300">Active Now</p><p className="mt-1 text-xl font-bold text-emerald-600">{summary.active}</p></Card>
        <Card><p className="text-sm text-ink-300">Departments</p><p className="mt-1 text-xl font-bold text-ink-900">{summary.departments}</p></Card>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {team.map((m) => <TeamCard key={m.id} member={m} />)}
      </div>
    </div>
  );
}
