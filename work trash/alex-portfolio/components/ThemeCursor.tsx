"use client";

import { useEffect, useState } from "react";

const themes = [
  { id: "aurora", label: "Aurora", color: "#8b5cf6" },
  { id: "ocean", label: "Ocean", color: "#06b6d4" },
  { id: "ember", label: "Ember", color: "#f97316" },
];

export default function ThemeCursor() {
  const [theme, setTheme] = useState("aurora");
  const [glow, setGlow] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("alexdev:theme");
    if (saved && themes.some((item) => item.id === saved)) setTheme(saved);
    setGlow(localStorage.getItem("alexdev:cursor-glow") !== "off");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("alexdev:theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("cursor-glow-on", glow);
    localStorage.setItem("alexdev:cursor-glow", glow ? "on" : "off");
    if (!glow) return;
    const move = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [glow]);

  return (
    <aside className="personalize" aria-label="Personalize the site">
      <span className="personalize-label">MAKE IT YOURS</span>
      <div className="theme-swatches" aria-label="Color theme">
        {themes.map((item) => <button key={item.id} title={`${item.label} theme`} aria-label={`${item.label} theme`} aria-pressed={theme === item.id} onClick={() => setTheme(item.id)} style={{ "--swatch": item.color } as React.CSSProperties} className="theme-swatch" />)}
      </div>
      <button className={`glow-toggle ${glow ? "is-on" : ""}`} onClick={() => setGlow((value) => !value)} aria-pressed={glow}><span>✳</span> Cursor glow <b>{glow ? "ON" : "OFF"}</b></button>
    </aside>
  );
}
