// ============================================================
// CONTROLLER: Team
// ============================================================
import { team } from "@/models/team.model";

export function getTeam() {
  return team;
}

export function getTeamSummary() {
  const total = team.length;
  const active = team.filter((m) => m.status === "Active").length;
  const departments = new Set(team.map((m) => m.department)).size;
  return { total, active, departments };
}
