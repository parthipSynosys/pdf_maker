"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { GameId } from "@/lib/games";

type Best = Partial<Record<GameId, number>>;

type Ctx = {
  name: string;
  best: Best;
  total: number;
  setName: (n: string) => void;
  /** Saves the score if it's a personal best. Returns true on a new best. */
  submit: (game: GameId, score: number) => boolean;
  reset: () => void;
};

const KEY = "alexdev:arcade:v1";
const ScoresContext = createContext<Ctx | null>(null);

export function ScoresProvider({ children }: { children: React.ReactNode }) {
  const [name, setNameState] = useState("You");
  const [best, setBest] = useState<Best>({});
  const [loaded, setLoaded] = useState(false);
  const bestRef = useRef<Best>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string; best?: Best };
        if (parsed.name) setNameState(parsed.name);
        if (parsed.best) {
          setBest(parsed.best);
          bestRef.current = parsed.best;
        }
      }
    } catch {
      /* storage unavailable – ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ name, best }));
    } catch {
      /* ignore */
    }
  }, [name, best, loaded]);

  const submit = useCallback((game: GameId, score: number) => {
    if (score <= 0) return false;
    const prev = bestRef.current[game] ?? 0;
    if (score <= prev) return false;
    const next = { ...bestRef.current, [game]: score };
    bestRef.current = next;
    setBest(next);
    return true;
  }, []);

  const setName = useCallback((n: string) => setNameState(n.slice(0, 14)), []);
  const reset = useCallback(() => {
    bestRef.current = {};
    setBest({});
  }, []);

  const total = useMemo(() => Object.values(best).reduce((a, b) => a + (b ?? 0), 0), [best]);
  const value = useMemo(() => ({ name, best, total, setName, submit, reset }), [name, best, total, setName, submit, reset]);

  return <ScoresContext.Provider value={value}>{children}</ScoresContext.Provider>;
}

export function useScores() {
  const ctx = useContext(ScoresContext);
  if (!ctx) throw new Error("useScores must be used within ScoresProvider");
  return ctx;
}
