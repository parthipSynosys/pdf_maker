"use client";

import { useEffect, useRef, useState } from "react";
import { useScores } from "../ScoresProvider";
import { Hud } from "./ui";

type Cell = "X" | "O" | null;
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winnerOf(b: Cell[]): { who: "X" | "O"; line: number[] } | null {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a] as "X" | "O", line: l };
  }
  return null;
}

function minimax(b: Cell[], aiTurn: boolean, depth: number): number {
  const w = winnerOf(b);
  if (w) return w.who === "O" ? 10 - depth : depth - 10;
  if (b.every(Boolean)) return 0;
  const scores: number[] = [];
  b.forEach((c, i) => {
    if (c) return;
    const n = [...b];
    n[i] = aiTurn ? "O" : "X";
    scores.push(minimax(n, !aiTurn, depth + 1));
  });
  return aiTurn ? Math.max(...scores) : Math.min(...scores);
}

function aiMove(b: Cell[]): number {
  const empty = b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  // The AI slips up 25% of the time so the player can actually win.
  if (Math.random() < 0.25) return empty[Math.floor(Math.random() * empty.length)];
  let bestScore = -Infinity;
  let moves: number[] = [];
  for (const i of empty) {
    const n = [...b];
    n[i] = "O";
    const s = minimax(n, false, 1);
    if (s > bestScore) { bestScore = s; moves = [i]; }
    else if (s === bestScore) moves.push(i);
  }
  return moves[Math.floor(Math.random() * moves.length)];
}

export default function TicTacToe() {
  const { submit, best } = useScores();
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [thinking, setThinking] = useState(false);
  const [outcome, setOutcome] = useState<"win" | "draw" | "loss" | null>(null);
  const [line, setLine] = useState<number[]>([]);
  const [record, setRecord] = useState({ w: 0, d: 0, l: 0 });
  const [score, setScore] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const conclude = (b: Cell[]): boolean => {
    const w = winnerOf(b);
    let res: "win" | "draw" | "loss" | null = null;
    if (w) res = w.who === "X" ? "win" : "loss";
    else if (b.every(Boolean)) res = "draw";
    if (!res) return false;
    const pts = res === "win" ? 1000 : res === "draw" ? 400 : 0;
    setOutcome(res);
    setLine(w?.line ?? []);
    setScore(pts);
    setIsBest(submit("tictactoe", pts));
    setRecord((r) => ({ w: r.w + (res === "win" ? 1 : 0), d: r.d + (res === "draw" ? 1 : 0), l: r.l + (res === "loss" ? 1 : 0) }));
    return true;
  };

  const play = (i: number) => {
    if (board[i] || outcome || thinking) return;
    const b = [...board];
    b[i] = "X";
    setBoard(b);
    if (conclude(b)) return;
    setThinking(true);
    timer.current = window.setTimeout(() => {
      const nb = [...b];
      nb[aiMove(nb)] = "O";
      setBoard(nb);
      setThinking(false);
      conclude(nb);
    }, 400);
  };

  const again = () => {
    clearTimeout(timer.current);
    setBoard(Array(9).fill(null));
    setOutcome(null);
    setLine([]);
    setThinking(false);
    setIsBest(false);
  };

  const msg =
    outcome === "win" ? "You win! 🎉" : outcome === "loss" ? "AI wins 🤖" : outcome === "draw" ? "It's a draw" : thinking ? "AI is thinking…" : "Your move (X)";

  return (
    <div>
      <Hud
        items={[
          { label: "W / D / L", value: `${record.w}/${record.d}/${record.l}` },
          { label: "Best", value: best.tictactoe ?? 0 },
        ]}
      />
      <div className="mb-3 text-center font-heading text-lg font-bold text-indigo-700">{msg}</div>
      <div className="mx-auto grid max-w-[300px] grid-cols-3 gap-2.5">
        {board.map((c, i) => (
          <button
            key={i}
            onClick={() => play(i)}
            disabled={!!c || !!outcome || thinking}
            aria-label={`Cell ${i + 1}${c ? `, ${c}` : ""}`}
            className={`aspect-square rounded-2xl border font-heading text-5xl font-extrabold transition-all ${
              line.includes(i) ? "border-emerald-300 bg-emerald-100" : "glass-card hover:bg-white/80"
            } ${c === "X" ? "text-indigo-600" : "text-pink-500"}`}
          >
            {c}
          </button>
        ))}
      </div>
      {outcome && (
        <div className="mt-5 text-center">
          <div className="text-sm font-semibold text-slate-600">
            +{score} points · {isBest ? "🎉 New personal best!" : `Your best: ${(best.tictactoe ?? 0).toLocaleString()}`}
          </div>
          <button onClick={again} className="btn-primary mt-3" autoFocus>
            Play again
          </button>
        </div>
      )}
    </div>
  );
}
