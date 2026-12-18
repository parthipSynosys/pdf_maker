"use client";

import { GAMES } from "@/lib/games";
import { useScores } from "./ScoresProvider";
import { useUI } from "./UIProvider";
import Leaderboard from "./Leaderboard";

export default function Arcade() {
  const { openGame } = useUI();
  const { best } = useScores();

  return (
    <section id="arcade" className="mx-auto max-w-[1440px] scroll-mt-6 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-8 flex flex-col gap-2 px-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Playground</span>
          <h2 className="mt-1 font-heading text-3xl font-extrabold text-slate-900">Gaming Arena</h2>
        </div>
        <p className="text-sm font-medium text-slate-500">Pick a game below and test your score against the leaderboard.</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-8">
          {GAMES.map((g) => (
            <div key={g.id} className="glass-card group flex h-52 flex-col justify-between rounded-3xl p-5 transition-all hover:-translate-y-1">
              <div>
                <div className="flex items-start justify-between">
                  <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-xl shadow-sm ${g.iconBg}`}>{g.emoji}</div>
                  {best[g.id] ? (
                    <span className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-bold text-indigo-600">Best {best[g.id]!.toLocaleString()}</span>
                  ) : null}
                </div>
                <h3 className="font-heading text-base font-bold text-slate-900">{g.title}</h3>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{g.tag}</span>
              </div>
              <button
                onClick={() => openGame(g.id)}
                className="glass-pill w-full rounded-xl py-2.5 text-xs font-semibold text-indigo-700 shadow-sm transition-all group-hover:bg-indigo-600 group-hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Play Game
              </button>
            </div>
          ))}
        </div>
        <div className="lg:col-span-4">
          <Leaderboard />
        </div>
      </div>
    </section>
  );
}
