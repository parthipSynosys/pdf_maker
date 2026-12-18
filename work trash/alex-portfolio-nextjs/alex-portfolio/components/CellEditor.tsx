"use client";

import { useEffect, useRef, useState } from "react";

const SIZE = 64; // stored tile resolution (px)
const COLORS = ["#1e1b4b", "#4f46e5", "#a855f7", "#ec4899", "#ef4444", "#f59e0b", "#10b981", "#0ea5e9"];

type Props = {
  index: number;
  existing?: string;
  onSave: (dataUrl: string) => boolean;
  onRemove: () => void;
  onClose: () => void;
};

export default function CellEditor({ index, existing, onSave, onRemove, onClose }: Props) {
  const [tab, setTab] = useState<"photo" | "sketch">(existing ? "sketch" : "photo");
  const [photo, setPhoto] = useState<string | null>(null);
  const [color, setColor] = useState(COLORS[1]);
  const [brush, setBrush] = useState(4);
  const [erase, setErase] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  // Prepare the sketch canvas (white page, or the existing tile so it can be edited)
  useEffect(() => {
    if (tab !== "sketch") return;
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (existing) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, SIZE, SIZE);
      img.src = existing;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const pos = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };

  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = canvasRef.current!.getContext("2d")!;
    ctx.strokeStyle = erase ? "#fff" : color;
    ctx.lineWidth = brush;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pos(e);
    last.current = p;
    const ctx = canvasRef.current!.getContext("2d")!;
    ctx.fillStyle = erase ? "#fff" : color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, brush / 2, 0, Math.PI * 2);
    ctx.fill();
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const p = pos(e);
    stroke(last.current, p);
    last.current = p;
  };
  const up = () => {
    drawing.current = false;
    last.current = null;
  };

  const clearSketch = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // centre-crop to a square, then shrink to tile size
        const c = document.createElement("canvas");
        c.width = c.height = SIZE;
        const ctx = c.getContext("2d")!;
        const s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, SIZE, SIZE);
        setPhoto(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => setError("Couldn't read that image.");
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const save = () => {
    const url = tab === "photo" ? photo : canvasRef.current?.toDataURL("image/png");
    if (!url) return;
    if (!onSave(url)) setError("Browser storage is full — remove a few tiles and try again.");
  };

  const x = index % 100;
  const y = Math.floor(index / 100);
  const tabBtn = (t: "photo" | "sketch", label: string) => (
    <button
      onClick={() => { setTab(t); setError(""); }}
      className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${tab === t ? "bg-indigo-600 text-white shadow" : "glass-pill text-indigo-700 hover:bg-white"}`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Tile {x + 1} × {y + 1} {existing ? "· already filled" : "· empty"}
      </p>
      <div className="mb-5 flex gap-2">
        {tabBtn("photo", "📷 Add photo")}
        {tabBtn("sketch", "✏️ Draw sketch")}
      </div>

      {tab === "photo" && (
        <div className="text-center">
          <div className="glass-card mx-auto mb-4 flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl">
            {photo || existing ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo ?? existing} alt="Tile preview" className="h-full w-full object-cover" />
            ) : (
              <span className="px-4 text-sm text-slate-400">Your photo will be cropped to a square</span>
            )}
          </div>
          <label className="btn-glass inline-block cursor-pointer">
            Choose photo
            <input type="file" accept="image/*" onChange={onFile} className="hidden" />
          </label>
          <p className="mt-2 text-xs text-slate-400">No photo? Switch to “Draw sketch”.</p>
        </div>
      )}

      {tab === "sketch" && (
        <div>
          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className="mx-auto block h-64 w-64 max-w-full cursor-crosshair touch-none rounded-2xl border border-white bg-white shadow-md"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => { setColor(c); setErase(false); }}
                aria-label={`Colour ${c}`}
                style={{ background: c }}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${!erase && color === c ? "scale-110 border-slate-800" : "border-white"}`}
              />
            ))}
            <button
              onClick={() => setErase((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${erase ? "bg-indigo-600 text-white" : "glass-pill text-indigo-700"}`}
            >
              Eraser
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-3 text-xs font-semibold text-slate-500">
            Brush
            <input type="range" min={1} max={10} value={brush} onChange={(e) => setBrush(+e.target.value)} className="w-32 accent-indigo-600" />
            <button onClick={clearSketch} className="text-indigo-600 hover:text-indigo-800">Clear</button>
          </div>
        </div>
      )}

      {error && <p className="mt-4 text-center text-sm font-medium text-rose-600">{error}</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        {existing ? (
          <button onClick={onRemove} className="text-sm font-semibold text-rose-600 hover:text-rose-800">Remove tile</button>
        ) : <span />}
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-glass px-5 py-2.5">Cancel</button>
          <button onClick={save} disabled={tab === "photo" && !photo} className="btn-primary px-5 py-2.5 disabled:opacity-50">
            Save to wall
          </button>
        </div>
      </div>
    </div>
  );
}
