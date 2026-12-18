"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import CellEditor from "./CellEditor";

const N = 100;
const KEY = "alexdev:wall:v1";

export default function PixelWall() {
  const [cells, setCells] = useState<Record<number, string>>({});
  const [canvasSize, setCanvasSize] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [imgVersion, setImgVersion] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgs = useRef(new Map<number, HTMLImageElement>());

  // load saved tiles
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setCells(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  // keep decoded images in sync with saved tiles
  useEffect(() => {
    const map = imgs.current;
    for (const k of [...map.keys()]) if (!(k in cells)) map.delete(k);
    Object.entries(cells).forEach(([k, src]) => {
      const i = +k;
      const cached = map.get(i);
      if (cached && cached.dataset.src === src) return;
      const img = new Image();
      img.dataset.src = src;
      img.onload = () => setImgVersion((v) => v + 1);
      img.src = src;
      map.set(i, img);
    });
    setImgVersion((v) => v + 1);
  }, [cells]);

  // Keep the community canvas fitted to its container and redraw on resize.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const observer = new ResizeObserver(([entry]) => setCanvasSize(entry.contentRect.width));
    if (c.parentElement) observer.observe(c.parentElement);
    return () => observer.disconnect();
  }, []);

  // draw
  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const px = Math.max(1, canvasSize);
    const cell = px / N;
    c.width = Math.round(px * dpr);
    c.height = Math.round(px * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(0, 0, px, px);

    imgs.current.forEach((img, i) => {
      if (!img.complete || !img.naturalWidth) return;
      ctx.drawImage(img, (i % N) * cell, Math.floor(i / N) * cell, cell, cell);
    });

    ctx.strokeStyle = "rgba(99,102,241,0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      ctx.moveTo(i * cell + 0.5, 0);
      ctx.lineTo(i * cell + 0.5, px);
      ctx.moveTo(0, i * cell + 0.5);
      ctx.lineTo(px, i * cell + 0.5);
    }
    ctx.stroke();

    if (hover !== null) {
      const hx = (hover % N) * cell;
      const hy = Math.floor(hover / N) * cell;
      ctx.fillStyle = "rgba(99,102,241,0.25)";
      ctx.fillRect(hx, hy, cell, cell);
      ctx.strokeStyle = "#4f46e5";
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 1, hy + 1, cell - 2, cell - 2);
    }
  }, [canvasSize, hover, imgVersion]);

  const indexAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(N - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * N)));
    const y = Math.min(N - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * N)));
    return y * N + x;
  };

  const persist = (next: Record<number, string>): boolean => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return false;
    }
    setCells(next);
    return true;
  };

  const save = (dataUrl: string) => {
    if (selected === null) return false;
    const ok = persist({ ...cells, [selected]: dataUrl });
    if (ok) setSelected(null);
    return ok;
  };

  const remove = () => {
    if (selected === null) return;
    const next = { ...cells };
    delete next[selected];
    persist(next);
    setSelected(null);
  };

  const clearAll = () => {
    if (filled && window.confirm("Remove every tile from the wall?")) persist({});
  };

  const filled = Object.keys(cells).length;

  return (
    <section id="wall" className="mx-auto max-w-[1440px] scroll-mt-6 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-8 flex flex-col gap-2 px-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">Community canvas</span>
          <h2 className="mt-1 font-heading text-3xl font-extrabold text-slate-900">Pixel Wall</h2>
        </div>
        <p className="max-w-md text-sm font-medium text-slate-500">
          10,000 tiles. Click any square to pin a photo — or draw a quick sketch if you don&apos;t have one.
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-4 shadow-lg sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span className="glass-pill rounded-full px-3 py-1.5">
              {filled.toLocaleString()} / {(N * N).toLocaleString()} filled
            </span>
            <span className="glass-pill rounded-full px-3 py-1.5 text-indigo-700">
              {hover !== null ? `Tile ${(hover % N) + 1} × ${Math.floor(hover / N) + 1}` : "Hover a tile"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
            <span className="glass-pill rounded-full px-3 py-1.5">↔ Auto-fit canvas</span>
            {filled > 0 && (
              <button onClick={clearAll} className="text-indigo-600 hover:text-indigo-800">Clear wall</button>
            )}
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-2xl border border-white/80 bg-white/40">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="100 by 100 pixel wall. Click a tile to add a photo or sketch."
            className="block h-auto w-full cursor-crosshair"
            style={{ aspectRatio: "1 / 1" }}
            onMouseMove={(e) => setHover(indexAt(e))}
            onMouseLeave={() => setHover(null)}
            onClick={(e) => setSelected(indexAt(e))}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">The full 100 × 100 canvas stays in view—no inner scrolling. Your tiles are saved in this browser.</p>
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected !== null && cells[selected] ? "Edit tile" : "Add to the wall"}
        maxWidth="max-w-md"
      >
        {selected !== null && (
          <CellEditor
            key={selected}
            index={selected}
            existing={cells[selected]}
            onSave={save}
            onRemove={remove}
            onClose={() => setSelected(null)}
          />
        )}
      </Modal>
    </section>
  );
}
