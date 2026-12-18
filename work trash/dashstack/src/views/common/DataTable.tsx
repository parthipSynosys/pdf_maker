"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import Card from "./Card";
import { TableRow } from "@/models/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

type SortKey = keyof TableRow;

export default function DataTable({ rows }: { rows: TableRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [asc, setAsc] = useState(false);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return asc ? av - bv : bv - av;
      return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [rows, sortKey, asc]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setAsc((v) => !v);
    else { setSortKey(key); setAsc(true); }
  };

  const columns: { key: SortKey; label: string }[] = [
    { key: "company", label: "Company" },
    { key: "contact", label: "Contact" },
    { key: "email", label: "Email" },
    { key: "country", label: "Country" },
    { key: "employees", label: "Employees" },
    { key: "revenue", label: "Revenue" },
  ];

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-surface text-xs uppercase tracking-wide text-ink-300">
              {columns.map((col) => (
                <th key={col.key} className="px-6 py-3 font-semibold">
                  <button onClick={() => toggleSort(col.key)} className="flex items-center gap-1 hover:text-ink-700">
                    {col.label} <ArrowUpDown size={12} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.id} className="border-b border-surface hover:bg-surface/60">
                <td className="px-6 py-4 font-medium text-ink-900">{row.company}</td>
                <td className="px-6 py-4 text-ink-500">{row.contact}</td>
                <td className="px-6 py-4 text-ink-500">{row.email}</td>
                <td className="px-6 py-4 text-ink-500">{row.country}</td>
                <td className="px-6 py-4 text-ink-500">{formatNumber(row.employees)}</td>
                <td className="px-6 py-4 font-medium text-ink-900">{formatCurrency(row.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
