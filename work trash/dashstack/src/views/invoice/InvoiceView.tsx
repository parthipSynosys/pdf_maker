"use client";

import { Printer, Send } from "lucide-react";
import Card from "@/views/common/Card";
import { formatCurrency } from "@/lib/utils";

interface InvoiceItemWithTotal {
  id: string;
  description: string;
  quantity: number;
  baseCost: number;
  totalCost: number;
}

export default function InvoiceView({
  invoice,
}: {
  invoice: {
    id: string;
    invoiceFrom: { name: string; address: string };
    invoiceTo: { name: string; address: string };
    invoiceDate: string;
    dueDate: string;
    items: InvoiceItemWithTotal[];
    total: number;
  };
}) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-6 border-b border-surface pb-6">
        <div>
          <p className="text-sm text-ink-300">Invoice From :</p>
          <p className="mt-1 font-semibold text-ink-900">{invoice.invoiceFrom.name}</p>
          <p className="text-sm text-ink-500">{invoice.invoiceFrom.address}</p>
        </div>
        <div>
          <p className="text-sm text-ink-300">Invoice To :</p>
          <p className="mt-1 font-semibold text-ink-900">{invoice.invoiceTo.name}</p>
          <p className="text-sm text-ink-500">{invoice.invoiceTo.address}</p>
        </div>
        <div className="text-sm text-ink-500">
          <p><span className="text-ink-300">Invoice Date :</span> {invoice.invoiceDate}</p>
          <p className="mt-1"><span className="text-ink-300">Due Date :</span> {invoice.dueDate}</p>
          <p className="mt-1 font-mono text-xs text-ink-300">{invoice.id}</p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="rounded-lg bg-surface text-xs uppercase tracking-wide text-ink-300">
              <th className="rounded-l-lg px-4 py-3 font-semibold">Serial No.</th>
              <th className="px-4 py-3 font-semibold">Description</th>
              <th className="px-4 py-3 font-semibold">Quantity</th>
              <th className="px-4 py-3 font-semibold">Base Cost</th>
              <th className="rounded-r-lg px-4 py-3 font-semibold">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={item.id} className="border-b border-surface">
                <td className="px-4 py-4 text-ink-500">{i + 1}</td>
                <td className="px-4 py-4 font-medium text-ink-900">{item.description}</td>
                <td className="px-4 py-4 text-ink-500">{item.quantity}</td>
                <td className="px-4 py-4 text-ink-500">{formatCurrency(item.baseCost)}</td>
                <td className="px-4 py-4 font-medium text-ink-900">{formatCurrency(item.totalCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-end">
        <p className="text-lg font-bold text-ink-900">
          Total&nbsp;&nbsp;=&nbsp;&nbsp;<span className="text-primary-600">{formatCurrency(invoice.total)}</span>
        </p>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface">
          <Printer size={16} /> Print
        </button>
        <button className="flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">
          Send <Send size={16} />
        </button>
      </div>
    </Card>
  );
}
