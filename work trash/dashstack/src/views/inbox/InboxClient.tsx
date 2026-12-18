"use client";

import { useState } from "react";
import { Search, Star, Trash2, Info, Archive, Plus } from "lucide-react";
import Card from "@/views/common/Card";
import { Mail } from "@/models/types";
import { cn } from "@/lib/utils";

const folders = [
  { name: "Inbox", count: 1253 },
  { name: "Starred", count: 245 },
  { name: "Sent", count: 24532 },
  { name: "Draft", count: 9 },
  { name: "Spam", count: 14 },
  { name: "Important", count: 18 },
  { name: "Bin", count: 9 },
];

const labelColors: Record<string, string> = {
  Primary: "bg-emerald-50 text-emerald-600",
  Social: "bg-sky-50 text-sky-600",
  Work: "bg-amber-50 text-amber-600",
  Friends: "bg-violet-50 text-violet-600",
};

export default function InboxClient({ mails }: { mails: Mail[] }) {
  const [activeFolder, setActiveFolder] = useState("Inbox");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visibleMails = activeFolder === "Starred" ? mails.filter((m) => m.starred) : mails;

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      <Card>
        <button className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">
          <Plus size={16} /> Compose
        </button>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-300">My Email</p>
        <div className="flex flex-col gap-1">
          {folders.map((f) => (
            <button
              key={f.name}
              onClick={() => setActiveFolder(f.name)}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium",
                activeFolder === f.name ? "bg-primary-50 text-primary-600" : "text-ink-500 hover:bg-surface"
              )}
            >
              {f.name}
              <span className="text-xs text-ink-300">{f.count.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-ink-300">Label</p>
        <div className="flex flex-col gap-1">
          {Object.keys(labelColors).map((l) => (
            <div key={l} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-500">
              <span className={cn("h-2.5 w-2.5 rounded-sm", labelColors[l].split(" ")[0])} /> {l}
            </div>
          ))}
        </div>
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="flex items-center gap-3 border-b border-surface p-4">
          <div className="flex flex-1 items-center gap-2 rounded-full bg-surface px-4 py-2">
            <Search size={16} className="text-ink-300" />
            <input placeholder="Search mail" className="w-full bg-transparent text-sm focus:outline-none" />
          </div>
          <button className="rounded-lg border border-slate-200 p-2 text-ink-500 hover:bg-surface"><Archive size={16} /></button>
          <button className="rounded-lg border border-slate-200 p-2 text-ink-500 hover:bg-surface"><Info size={16} /></button>
          <button className="rounded-lg border border-slate-200 p-2 text-ink-500 hover:bg-surface"><Trash2 size={16} /></button>
        </div>

        <div className="divide-y divide-surface">
          {visibleMails.map((m) => (
            <div key={m.id} className={cn("flex items-center gap-4 px-5 py-3.5 hover:bg-surface/60", !m.read && "bg-primary-50/30")}>
              <input type="checkbox" checked={selected.has(m.id)} onChange={() => toggle(m.id)} className="h-4 w-4 rounded border-slate-300" />
              <Star size={16} className={m.starred ? "fill-amber-400 text-amber-400" : "text-ink-300"} />
              <img src={m.avatar} className="h-8 w-8 rounded-full object-cover" alt={m.sender} />
              <p className={cn("w-40 shrink-0 truncate text-sm", !m.read ? "font-semibold text-ink-900" : "text-ink-700")}>{m.sender}</p>
              {m.label && (
                <span className={cn("hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium sm:inline-block", labelColors[m.label])}>
                  {m.label}
                </span>
              )}
              <p className="flex-1 truncate text-sm text-ink-500">{m.subject}</p>
              <p className="shrink-0 text-xs text-ink-300">{m.time}</p>
            </div>
          ))}
          {visibleMails.length === 0 && (
            <p className="p-10 text-center text-sm text-ink-300">No mail here.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
