"use client";

import { useEffect, useRef, useState } from "react";
import { useScores } from "../ScoresProvider";
import { Hud, Overlay, ResultPanel, StartPanel } from "./ui";

const DURATION = 30;
const WORDS = (
  "pixel code game level score react render canvas array state hook build deploy loop stack queue debug " +
  "token async await fetch route style theme layout sprite shader frame input event click focus merge " +
  "commit branch patch query cache proxy thread vector matrix random spawn boost combo quest portal " +
  "rocket orbit neon cyber logic binary module script server client socket stream"
).split(" ");

function makeQueue(): string[] {
  const out: string[] = [];
  while (out.length < 150) {
    const shuffled = [...WORDS].sort(() => Math.random() - 0.5);
    out.push(...shuffled);
  }
  return out;
}

export default function Typing() {
  const { submit, best } = useScores();
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [queue, setQueue] = useState<string[]>(() => makeQueue());
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState({ wpm: 0, acc: 0 });
  const [isBest, setIsBest] = useState(false);
  const stats = useRef({ chars: 0, correct: 0, wrong: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === "playing" && timeLeft <= 0) {
      const { chars, correct, wrong } = stats.current;
      const wpm = Math.round((chars / 5) * (60 / DURATION));
      const total = correct + wrong;
      const acc = total ? correct / total : 0;
      const pts = Math.round(wpm * acc * 20);
      setResult({ wpm, acc: Math.round(acc * 100) });
      setScore(pts);
      setIsBest(submit("typing", pts));
      setStatus("over");
    }
  }, [timeLeft, status, submit]);

  const start = () => {
    stats.current = { chars: 0, correct: 0, wrong: 0 };
    setQueue(makeQueue());
    setIdx(0);
    setInput("");
    setTimeLeft(DURATION);
    setIsBest(false);
    setStatus("playing");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const commit = (typed: string) => {
    const target = queue[idx];
    if (typed === target) {
      stats.current.chars += target.length + 1;
      stats.current.correct += 1;
    } else {
      stats.current.wrong += 1;
    }
    setIdx((i) => i + 1);
    setInput("");
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (v.endsWith(" ")) {
      const typed = v.trim();
      if (typed) commit(typed);
      else setInput("");
    } else {
      setInput(v);
    }
  };

  const current = queue[idx];
  const visible = queue.slice(idx + 1, idx + 14);

  return (
    <div>
      <Hud
        items={[
          { label: "Time", value: `${Math.max(timeLeft, 0)}s` },
          { label: "Words", value: idx },
          { label: "Best", value: best.typing ?? 0 },
        ]}
      />
      <div className="relative rounded-2xl">
        <div className="glass-card min-h-[150px] rounded-2xl p-5 text-lg leading-relaxed">
          <div className="mb-3">
            {current.split("").map((ch, i) => {
              let cls = "text-slate-700";
              if (i < input.length) cls = input[i] === ch ? "text-emerald-600" : "rounded bg-rose-100 text-rose-600";
              return (
                <span key={i} className={`font-mono text-2xl font-bold ${cls} ${i === input.length ? "border-b-2 border-indigo-500" : ""}`}>
                  {ch}
                </span>
              );
            })}
          </div>
          <div className="font-mono text-sm text-slate-400">{visible.join(" ")}</div>
        </div>
        <input
          ref={inputRef}
          value={input}
          onChange={onChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && input.trim()) {
              e.preventDefault();
              commit(input.trim());
            }
          }}
          disabled={status !== "playing"}
          placeholder="Type here, press space after each word…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="glass-pill mt-3 w-full rounded-2xl px-4 py-3 font-mono text-base text-slate-800 outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {status === "idle" && (
          <Overlay>
            <StartPanel description={`Type each word and press space. You have ${DURATION} seconds — accuracy counts!`} onStart={start} />
          </Overlay>
        )}
        {status === "over" && (
          <Overlay>
            <ResultPanel score={score} best={best.typing ?? 0} isBest={isBest} onAgain={start} headline="Time's up" detail={`${result.wpm} WPM · ${result.acc}% accuracy`} />
          </Overlay>
        )}
      </div>
    </div>
  );
}
