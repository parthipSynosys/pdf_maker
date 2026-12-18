"use client";

import { useState } from "react";

export default function ContactForm({ onDone }: { onDone: () => void }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="py-6 text-center">
        <div className="text-5xl">💌</div>
        <p className="mt-3 font-heading text-xl font-bold text-slate-900">Message sent!</p>
        <p className="mt-1 text-sm text-slate-500">Thanks for reaching out. I&apos;ll get back to you soon.</p>
        <button onClick={onDone} className="btn-primary mt-5">Close</button>
      </div>
    );
  }

  const field = "glass-pill w-full rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-400";
  const label = "mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={label}>Name</label>
        <input id="name" name="name" required maxLength={80} className={field} placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" required maxLength={120} className={field} placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="message" className={label}>Message</label>
        <textarea id="message" name="message" required minLength={10} maxLength={2000} rows={5} className={field} placeholder="What are you building?" />
      </div>
      {/* honeypot: hidden from humans, bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {state === "error" && <p className="text-sm font-medium text-rose-600">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn-primary w-full disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
