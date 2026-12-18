"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScores } from "../ScoresProvider";
import { Hud, Overlay, ResultPanel, StartPanel } from "./ui";

const COLS = 18;
const CELL = 20;
const W = COLS * CELL;

type Pt = { x: number; y: number };
const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const;
type DirName = keyof typeof DIRS;

const KEYMAP: Record<string, DirName> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  W: "up", S: "down", A: "left", D: "right",
};

export default function Snake() {
  const { submit, best } = useScores();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const touch = useRef<Pt | null>(null);

  const g = useRef({
    snake: [] as Pt[],
    dir: DIRS.right as Pt,
    queue: [] as Pt[],
    food: { x: 12, y: 9 } as Pt,
    eaten: 0,
    timer: 0,
  });

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = g.current;
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = "rgba(99,102,241,0.08)";
    ctx.lineWidth = 1;
    for (let i = 1; i < COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, W); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(W, i * CELL); ctx.stroke();
    }
    // food
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.arc(s.food.x * CELL + CELL / 2, s.food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
    ctx.fill();
    // snake
    s.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#4f46e5" : `hsl(${250 + Math.min(i, 30) * 2} 75% ${60 + Math.min(i, 20)}%)`;
      ctx.beginPath();
      ctx.roundRect(p.x * CELL + 1.5, p.y * CELL + 1.5, CELL - 3, CELL - 3, 6);
      ctx.fill();
    });
  }, []);

  const placeFood = () => {
    const s = g.current;
    let p: Pt;
    do {
      p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * COLS) };
    } while (s.snake.some((q) => q.x === p.x && q.y === p.y));
    s.food = p;
  };

  const reset = useCallback(() => {
    const s = g.current;
    clearTimeout(s.timer);
    s.snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
    s.dir = DIRS.right;
    s.queue = [];
    s.eaten = 0;
    placeFood();
    draw();
  }, [draw]);

  useEffect(() => {
    reset();
    return () => clearTimeout(g.current.timer);
  }, [reset]);

  const turn = useCallback((name: DirName) => {
    const s = g.current;
    const d = DIRS[name];
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if ((d.x === -last.x && d.y === -last.y) || (d.x === last.x && d.y === last.y)) return;
    if (s.queue.length < 2) s.queue.push(d);
  }, []);

  const tick = (): boolean => {
    const s = g.current;
    if (s.queue.length) s.dir = s.queue.shift()!;
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= COLS) return false;
    const eating = head.x === s.food.x && head.y === s.food.y;
    const body = eating ? s.snake : s.snake.slice(0, -1);
    if (body.some((p) => p.x === head.x && p.y === head.y)) return false;
    s.snake.unshift(head);
    if (eating) {
      s.eaten += 1;
      setScore(s.eaten * 100);
      placeFood();
    } else {
      s.snake.pop();
    }
    draw();
    return true;
  };

  const run = () => {
    const s = g.current;
    s.timer = window.setTimeout(() => {
      if (!tick()) {
        setStatus("over");
        setIsBest(submit("snake", s.eaten * 100));
        return;
      }
      run();
    }, Math.max(70, 150 - s.eaten * 5));
  };

  const start = () => {
    reset();
    setScore(0);
    setIsBest(false);
    setStatus("playing");
    run();
  };

  useEffect(() => {
    if (status !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const d = KEYMAP[e.key];
      if (d) {
        e.preventDefault();
        turn(d);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, turn]);

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    touch.current = null;
  };

  return (
    <div>
      <Hud items={[{ label: "Score", value: score }, { label: "Best", value: best.snake ?? 0 }]} />
      <div className="relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-2xl border border-white/80">
        <canvas
          ref={canvasRef}
          width={W}
          height={W}
          className="h-full w-full touch-none"
          onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={onTouchEnd}
        />
        {status === "idle" && (
          <Overlay>
            <StartPanel description="Use arrow keys or WASD (or swipe). Each food is worth 100 points." onStart={start} />
          </Overlay>
        )}
        {status === "over" && (
          <Overlay>
            <ResultPanel score={score} best={best.snake ?? 0} isBest={isBest} onAgain={start} />
          </Overlay>
        )}
      </div>
      <div className="mx-auto mt-4 grid w-36 grid-cols-3 gap-1.5 sm:hidden">
        {(["", "up", ""] as const).map((d, i) => d ? <Pad key={i} d={d} turn={turn} label="▲" /> : <span key={i} />)}
        <Pad d="left" turn={turn} label="◀" />
        <Pad d="down" turn={turn} label="▼" />
        <Pad d="right" turn={turn} label="▶" />
      </div>
    </div>
  );
}

function Pad({ d, turn, label }: { d: DirName; turn: (d: DirName) => void; label: string }) {
  return (
    <button onClick={() => turn(d)} className="glass-pill h-10 rounded-xl text-sm text-indigo-700 active:bg-white" aria-label={d}>
      {label}
    </button>
  );
}
