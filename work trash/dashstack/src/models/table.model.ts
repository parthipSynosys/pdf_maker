// ============================================================
// MODEL: Generic company Table demo data
// ============================================================
import { TableRow } from "./types";

const companies = ["Northwind Traders","Globex Corp","Initech","Umbrella Co","Stark Industries","Wayne Enterprises","Hooli","Soylent Corp","Acme Inc.","Wonka Industries","Cyberdyne Systems","Massive Dynamic"];
const contacts = ["Daniel Brooks","Sara Kim","Ali Hassan","Emma Watson","Ravi Kumar","Julia Chen","Mark Adams","Nina Patel","Tom Becker","Lucy Grant","Omar Farouk","Ana Silva"];
const countries = ["United States","Germany","UAE","United Kingdom","India","China","Canada","Brazil","France","Japan","Egypt","Portugal"];

export const tableRows: TableRow[] = companies.map((company, i) => ({
  id: `C-${i + 1}`,
  company,
  contact: contacts[i],
  email: `${contacts[i].toLowerCase().replace(" ", ".")}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
  country: countries[i],
  revenue: [1200000, 850000, 430000, 2100000, 3900000, 1750000, 990000, 640000, 5200000, 310000, 1450000, 2800000][i],
  employees: [340, 210, 95, 480, 1200, 610, 275, 150, 2200, 80, 390, 900][i],
}));
