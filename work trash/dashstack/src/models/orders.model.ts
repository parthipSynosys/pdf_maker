// ============================================================
// MODEL: Order Lists demo data
// ============================================================
import { Order, OrderType, OrderStatus } from "./types";

const firstNames = ["Christine","Rosie","Darrell","Gilbert","Alan","Alfred","Maggie","Rosie","Dollie","Harriett","Kelsie","Kelly","Herman","Karin","Justin","Marci","Lora","Fanny","Olga","Cecilia"];
const lastNames = ["Brooks","Pearson","Caldwell","Johnston","Cain","Murray","Sullivan","Todd","Hines","Rocha","Baird","Siphron","Aminoff","Vaccaro","Kertzmann","Senger","Houston","Weaver","Hogan","Webster"];
const streets = ["Kutch Green Apt. 448","Immanuel Ferry Suite 526","Frida Ports","Destiny Lake Suite 600","Mylene Throughway","Weimann Mountain","New Scotti­eberg","New Jon","Lyla Forge Suite 975","Rosenbaum Bridge","Ferry Drive","Green Sky Court","Bergnaum Falls","Sunny Meadows","Wisozk Isle"];
const types: OrderType[] = ["Electric","Book","Medicine","Mobile","Watch","Fashion"];
const statuses: OrderStatus[] = ["Completed","Processing","Rejected","On Hold","In Transit"];

export const orders: Order[] = Array.from({ length: 78 }).map((_, i) => {
  const idx = i % firstNames.length;
  const day = (i % 28) + 1;
  const month = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i % 12];
  return {
    id: String(i + 1).padStart(5, "0"),
    name: `${firstNames[idx]} ${lastNames[(idx + i) % lastNames.length]}`,
    avatar: `https://i.pravatar.cc/64?img=${(i % 70) + 1}`,
    address: `${100 + i * 7} ${streets[i % streets.length]}`,
    date: `${String(day).padStart(2, "0")} ${month} 2026`,
    type: types[i % types.length],
    status: statuses[i % statuses.length],
  };
});
