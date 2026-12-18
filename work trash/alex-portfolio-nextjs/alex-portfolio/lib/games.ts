export type GameId = "snake" | "memory" | "typing" | "aim" | "tictactoe";

export const GAMES: {
  id: GameId;
  title: string;
  tag: string;
  emoji: string;
  iconBg: string;
  blurb: string;
}[] = [
  { id: "snake", title: "Snake Rush", tag: "Arcade / Speed", emoji: "🐍", iconBg: "bg-emerald-100/70 text-emerald-700", blurb: "Eat, grow, and don't hit the walls. It gets faster!" },
  { id: "memory", title: "Memory Match", tag: "Puzzle / Memory", emoji: "🃏", iconBg: "bg-purple-100/70 text-purple-700", blurb: "Find all 8 pairs in as few moves as possible." },
  { id: "typing", title: "Type Racer", tag: "Typing / Reflex", emoji: "⌨️", iconBg: "bg-sky-100/70 text-sky-700", blurb: "Type as many words as you can in 30 seconds." },
  { id: "aim", title: "Aim Trainer", tag: "Shooter / Precision", emoji: "🎯", iconBg: "bg-rose-100/70 text-rose-700", blurb: "Click the targets fast. Misses cost you points." },
  { id: "tictactoe", title: "Tic-Tac-Toe vs AI", tag: "Strategy / Logic", emoji: "🤖", iconBg: "bg-indigo-100/70 text-indigo-700", blurb: "Beat the AI. It's smart, but not perfect." },
];

export const SEED_LEADERS = [
  { name: "NovaX", score: 9840 },
  { name: "PixelQueen", score: 9215 },
  { name: "ByteWolf", score: 8760 },
  { name: "ZenMaster", score: 8102 },
  { name: "GlitchKid", score: 6900 },
  { name: "Rookie42", score: 5200 },
  { name: "LagSpike", score: 3100 },
];
