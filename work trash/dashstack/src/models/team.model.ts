// ============================================================
// MODEL: Team demo data
// ============================================================
import { TeamMember } from "./types";

const teamNames = [
  "Moni Roy","Jullu Jalal","Peter Lewis","Minerva Barnett","Anthony Briggs",
  "Clifford Morgan","Cecilia Webster","Harvey Manning","Willie Blake","Fanny Weaver",
  "Olga Hogan","Lora Houston","Kevin Zhang","Priya Nair","Samuel Owusu",
];
const roles = ["Product Designer","Frontend Engineer","Backend Engineer","Marketing Lead","Sales Manager","QA Engineer","Data Analyst","HR Manager","DevOps Engineer","Customer Success"];
const departments = ["Design","Engineering","Engineering","Marketing","Sales","Engineering","Data","People","Engineering","Support"];
const statuses: TeamMember["status"][] = ["Active","Away","Offline"];

export const team: TeamMember[] = teamNames.map((name, i) => ({
  id: `T-${100 + i}`,
  name,
  role: roles[i % roles.length],
  avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 10}`,
  email: `${name.toLowerCase().replace(/\s+/g, ".")}@dashstack.io`,
  phone: `+1 (${200 + i}) 555-01${10 + i}`,
  department: departments[i % departments.length],
  status: statuses[i % statuses.length],
  tasksCompleted: [34, 58, 12, 67, 23, 89, 45, 30, 72, 19, 55, 41, 60, 28, 33][i],
}));
