"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import { useUI } from "./UIProvider";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#arcade", label: "Arcade" },
  { href: "#wall", label: "Wall" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { openContact } = useUI();

  return (
    <header className="glass-panel relative mb-12 rounded-3xl px-5 py-4 shadow-lg sm:px-8 md:mb-16">
      <div className="flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-400 text-xs font-bold text-white shadow-sm">✦</span>
          <span className="font-heading text-xl font-bold tracking-tight text-indigo-950 transition-colors hover:text-indigo-600">{SITE.handle}</span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-indigo-600">{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={openContact} className="glass-pill hidden rounded-full px-5 py-2.5 text-xs font-semibold text-indigo-700 shadow-sm transition-all hover:bg-white sm:block">
            Get in touch
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-indigo-700 md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mt-4 flex flex-col gap-1 border-t border-indigo-100/80 pt-3 text-sm font-semibold text-slate-700 md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-white/60">
              {l.label}
            </a>
          ))}
          <button
            onClick={() => { setOpen(false); openContact(); }}
            className="mt-1 rounded-xl bg-white/70 px-3 py-2.5 text-left text-indigo-700"
          >
            Get in touch
          </button>
        </nav>
      )}
    </header>
  );
}
