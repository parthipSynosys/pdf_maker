"use client";

import { useEffect, useRef, useState } from "react";
import { useScores } from "../ScoresProvider";
import { Hud, Overlay, ResultPanel, StartPanel } from "./ui";

const EMOJIS = ["🚀", "🎮", "👾", "🧩", "🎧", "⚡", "🔮", "🕹️"];

type Card = { id: number; emoji: string; matched: boolean };

function deal(): Card[] {
  const deck = [...EMOJIS, ...EMOJIS].map((emoji, i) => ({ id: i, emoji, matched: false }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function Memory() {
  const { submit, best } = useScores();
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [cards, setCards] = useState<Card[]>(() => deal());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const lock = useRef(false);
  const timeout = useRef<number>(0);

  useEffect(() => () => clearTimeout(timeout.current), []);

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const start = () => {
    clearTimeout(timeout.current);
    lock.current = false;
    setCards(deal());
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setIsBest(false);
    setStatus("playing");
  };

  const finish = (finalMoves: number, finalSeconds: number) => {
    const pts = Math.max(100, 3000 - finalMoves * 60 - finalSeconds * 15);
    setScore(pts);
    setIsBest(submit("memory", pts));
    setStatus("over");
  };

  const flip = (idx: number) => {
    if (status !== "playing" || lock.current) return;
    if (flipped.includes(idx) || cards[idx].matched) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length < 2) return;

    const newMoves = moves + 1;
    setMoves(newMoves);
    const [a, b] = next;
    if (cards[a].emoji === cards[b].emoji) {
      const updated = cards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
      setCards(updated);
      setFlipped([]);
      if (updated.every((c) => c.matched)) finish(newMoves, seconds);
    } else {
      lock.current = true;
      timeout.current = window.setTimeout(() => {
        setFlipped([]);
        lock.current = false;
      }, 750);
    }
  };

  return (
    <div>
      <Hud
        items={[
          { label: "Moves", value: moves },
          { label: "Time", value: `${seconds}s` },
          { label: "Best", value: best.memory ?? 0 },
        ]}
      />
      <div className="relative mx-auto max-w-[360px] rounded-2xl">
        <div className="grid grid-cols-4 gap-2.5">
          {cards.map((c, i) => {
            const show = c.matched || flipped.includes(i);
            return (
              <button
                key={c.id}
                onClick={() => flip(i)}
                aria-label={show ? c.emoji : "Hidden card"}
                className={`aspect-square rounded-2xl border text-3xl transition-all duration-200 ${
                  c.matched
                    ? "border-emerald-200 bg-emerald-100/80"
                    : show
                    ? "border-white bg-white shadow-md"
                    : "glass-card hover:-translate-y-0.5 hover:bg-white/80"
                }`}
              >
                {show ? c.emoji : <span className="text-lg text-indigo-300">✦</span>}
              </button>
            );
          })}
        </div>
        {status === "idle" && (
          <Overlay>
            <StartPanel description="Flip cards to find all 8 pairs. Fewer moves and faster time means a higher score." onStart={start} />
          </Overlay>
        )}
        {status === "over" && (
          <Overlay>
            <ResultPanel score={score} best={best.memory ?? 0} isBest={isBest} onAgain={start} headline="Cleared!" detail={`${moves} moves · ${seconds}s`} />
          </Overlay>
        )}
      </div>
    </div>
  );
}
