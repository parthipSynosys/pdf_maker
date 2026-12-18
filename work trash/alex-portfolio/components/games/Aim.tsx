"use client";

import { useEffect, useRef, useState } from "react";
import { useScores } from "../ScoresProvider";
import { Hud, Overlay, ResultPanel, StartPanel } from "./ui";

const DURATION = 30;
const randPos = () => ({ x: 8 + Math.random() * 84, y: 10 + Math.random() * 80 });

export default function Aim() {
  const { submit, best } = useScores();
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [pos, setPos] = useState(randPos);
  const [score, setScore] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const stats = useRef({ hits: 0, misses: 0 });

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // Target relocates on its own if you're too slow
  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setTimeout(() => setPos(randPos()), 1400);
    return () => clearTimeout(id);
  }, [status, pos]);

  useEffect(() => {
    if (status === "playing" && timeLeft <= 0) {
      const pts = Math.max(0, stats.current.hits * 100 - stats.current.misses * 25);
      setScore(pts);
      setIsBest(submit("aim", pts));
      setStatus("over");
    }
  }, [timeLeft, status, submit]);

  const start = () => {
    stats.current = { hits: 0, misses: 0 };
    setHits(0);
    setMisses(0);
    setTimeLeft(DURATION);
    setPos(randPos());
    setIsBest(false);
    setStatus("playing");
  };

  const hit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status !== "playing") return;
    stats.current.hits += 1;
    setHits(stats.current.hits);
    setPos(randPos());
  };

  const miss = () => {
    if (status !== "playing") return;
    stats.current.misses += 1;
    setMisses(stats.current.misses);
  };

  return (
    <div>
      <Hud
        items={[
          { label: "Time", value: `${Math.max(timeLeft, 0)}s` },
          { label: "Hits", value: hits },
          { label: "Misses", value: misses },
          { label: "Best", value: best.aim ?? 0 },
        ]}
      />
      <div
        onMouseDown={miss}
        className="glass-card relative h-72 w-full cursor-crosshair select-none overflow-hidden rounded-2xl"
      >
        {status === "playing" && (
          <button
            onMouseDown={hit}
            aria-label="Target"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rose-500 shadow-lg ring-4 ring-rose-200 transition-transform active:scale-90"
          >
            <span className="h-6 w-6 rounded-full bg-white ring-4 ring-rose-400" />
          </button>
        )}
        {status === "idle" && (
          <Overlay>
            <StartPanel description="Hit as many targets as you can in 30 seconds. +100 per hit, −25 per miss." onStart={start} />
          </Overlay>
        )}
        {status === "over" && (
          <Overlay>
            <ResultPanel score={score} best={best.aim ?? 0} isBest={isBest} onAgain={start} headline="Time's up" detail={`${hits} hits · ${misses} misses`} />
          </Overlay>
        )}
      </div>
    </div>
  );
}
