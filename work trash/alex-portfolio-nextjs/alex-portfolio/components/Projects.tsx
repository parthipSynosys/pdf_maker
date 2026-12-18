"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/site";

export default function Projects() {
  const [all, setAll] = useState(false);
  const shown = all ? PROJECTS : PROJECTS.slice(0, 3);

  return (
    <section id="projects" className="mx-auto max-w-[1440px] scroll-mt-6 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-8 flex items-center justify-between px-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Creations</span>
          <h2 className="mt-1 font-heading text-3xl font-extrabold text-slate-900">Selected work</h2>
        </div>
        <button
          onClick={() => setAll((a) => !a)}
          className="glass-pill rounded-full px-5 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition-all hover:bg-white"
        >
          {all ? "Show less" : "View all"}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <article key={p.title} className="glass-panel group overflow-hidden rounded-3xl transition-all hover:-translate-y-1">
            <div className={`flex h-44 items-center justify-center border-b border-white/60 bg-gradient-to-br p-6 ${p.bg}`}>
              <div className="glass-card flex h-16 w-16 items-center justify-center rounded-2xl text-3xl shadow-sm transition-transform group-hover:scale-110">{p.emoji}</div>
            </div>
            <div className="p-6">
              <h3 className="font-heading text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-normal text-slate-600">{p.desc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <span key={t} className={`glass-pill rounded-lg px-3 py-1 text-xs font-medium ${p.tagColor}`}>{t}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
