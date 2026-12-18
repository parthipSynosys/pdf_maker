"use client";

import { useMemo } from "react";
import { SEED_LEADERS } from "@/lib/games";
import { useScores } from "./ScoresProvider";

type Row = { name: string; score: number; you?: boolean; rank: number };

export default function Leaderboard() {
  const { name, total, best, setName, reset } = useScores();

  const rows = useMemo<Row[]>(() => {
    const all = [...SEED_LEADERS.map((e) => ({ ...e, you: false })), { name: name.trim() || "You", score: total, you: true }]
      .sort((a, b) => b.score - a.score)
      .map((e, i) => ({ ...e, rank: i + 1 }));
    const top = all.slice(0, 5);
    const me = all.find((e) => e.you)!;
    // Always show the player, even if they're outside the top 5.
    return top.some((e) => e.you) ? top : [...top.slice(0, 4), me];
  }, [name, total]);

  const played = Object.keys(best).length;

  return (
    <div className="glass-panel rounded-3xl p-6 shadow-lg">
      <div className="flex items-center justify-between border-b border-indigo-100/80 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏆</span>
          <h3 className="font-heading text-base font-bold text-slate-900">Global Leaderboard</h3>
        </div>
        <span className="rounded-full bg-purple-100/60 px-2.5 py-1 text-xs font-semibold text-purple-600">Top 5</span>
      </div>

      <div className="mt-3 space-y-1 text-sm">
        {rows.map((r) => (
          <div
            key={r.name + r.rank}
            className={`flex items-center justify-between rounded-xl px-3 py-3 ${
              r.you ? "border border-indigo-200/50 bg-indigo-50/70" : r.rank === 1 ? "bg-white/70 shadow-sm" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              {r.rank === 1 ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs shadow-sm">🏆</span>
              ) : (
                <span className={`w-6 text-center text-xs font-bold ${r.you ? "text-indigo-600" : "text-slate-400"}`}>{r.rank}</span>
              )}
              <span className={r.you ? "font-bold text-indigo-950" : r.rank === 1 ? "font-bold text-slate-900" : "font-medium text-slate-700"}>{r.name}</span>
            </div>
            <span className={`font-heading font-bold ${r.you ? "text-indigo-700" : r.rank === 1 ? "text-indigo-600" : "text-slate-600"}`}>
              {r.score.toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-indigo-100/80 pt-4">
        <label htmlFor="player-name" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Your name</label>
        <input
          id="player-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={14}
          className="glass-pill w-full rounded-xl px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{played}/5 games played · scores saved in your browser</span>
          {total > 0 && (
            <button onClick={reset} className="font-semibold text-indigo-600 hover:text-indigo-800">Reset</button>
          )}
        </div>
      </div>
    </div>
  );
}
