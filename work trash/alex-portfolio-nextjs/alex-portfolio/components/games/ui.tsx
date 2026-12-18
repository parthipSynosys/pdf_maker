"use client";

export function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/70 p-4 backdrop-blur-sm">
      <div className="text-center">{children}</div>
    </div>
  );
}

export function StartPanel({
  description,
  onStart,
  label = "Start game",
}: {
  description: string;
  onStart: () => void;
  label?: string;
}) {
  return (
    <>
      <p className="mx-auto mb-4 max-w-xs text-sm text-slate-600">{description}</p>
      <button onClick={onStart} className="btn-primary" autoFocus>
        {label}
      </button>
    </>
  );
}

export function ResultPanel({
  score,
  best,
  isBest,
  onAgain,
  headline = "Game over",
  detail,
}: {
  score: number;
  best: number;
  isBest: boolean;
  onAgain: () => void;
  headline?: string;
  detail?: string;
}) {
  return (
    <>
      <div className="text-xs font-bold uppercase tracking-wider text-purple-600">{headline}</div>
      <div className="font-heading text-5xl font-extrabold text-indigo-700">{score.toLocaleString()}</div>
      {detail && <div className="mt-1 text-xs text-slate-500">{detail}</div>}
      <div className="mt-2 text-sm font-semibold text-slate-600">
        {isBest ? "🎉 New personal best!" : `Your best: ${best.toLocaleString()}`}
      </div>
      <button onClick={onAgain} className="btn-primary mt-4" autoFocus>
        Play again
      </button>
    </>
  );
}

export function Hud({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      {items.map((i) => (
        <div key={i.label} className="glass-pill flex-1 rounded-xl px-3 py-2 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{i.label}</div>
          <div className="font-heading text-lg font-bold text-indigo-700">{i.value}</div>
        </div>
      ))}
    </div>
  );
}
