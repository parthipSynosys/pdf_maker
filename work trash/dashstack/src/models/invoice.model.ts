// ============================================================
// MODEL: Invoice demo data
// ============================================================
import { Invoice } from "./types";

export const invoice: Invoice = {
  id: "INV-2026-0091",
  invoiceFrom: { name: "Virginia Walker", address: "9694 Krajcik Locks Suite 635, Austin, TX" },
  invoiceTo: { name: "Austin Miller", address: "Brookview, 221 Baker Street, NY" },
  invoiceDate: "12 Nov 2026",
  dueDate: "25 Dec 2026",
  items: [
    { id: "1", description: "Children Toy", quantity: 2, baseCost: 20 },
    { id: "2", description: "Makeup Kit", quantity: 2, baseCost: 50 },
    { id: "3", description: "Asus Laptop", quantity: 5, baseCost: 100 },
    { id: "4", description: "iPhone X", quantity: 4, baseCost: 1000 },
  ],
};
