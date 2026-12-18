import { SITE } from "@/lib/site";

export default function Hero() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-6 lg:col-span-7">
        <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 shadow-sm" />
          Open to work
        </div>
        <h1 className="font-heading text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Hi, I&apos;m Alex.
          <br />
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">I build games and</span> web apps.
        </h1>
        <p className="max-w-xl text-lg font-normal leading-relaxed text-slate-600">
          Full-stack engineer crafting high-performance interactive web experiments, creative tools, and playable browser experiences.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-3">
          <a href="#projects" className="btn-primary px-7 py-3.5">View projects</a>
          <a href="#arcade" className="btn-glass px-7 py-3.5">Play my games</a>
        </div>
      </div>

      <div className="flex lg:col-span-5 lg:justify-end">
        <div className="glass-panel w-full max-w-sm rounded-3xl p-6 shadow-xl">
          <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
            <div className="mb-4 h-28 w-28 rounded-full bg-gradient-to-tr from-indigo-400 via-purple-400 to-pink-300 p-1 shadow-md">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white/70 font-heading text-3xl font-extrabold text-indigo-700 backdrop-blur-md">AM</div>
            </div>
            <div className="font-heading text-lg font-bold text-slate-900">{SITE.name}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">{SITE.role}</div>
            <div className="glass-pill mt-4 flex gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-indigo-600">🎮 Creative Technologist</div>
          </div>
        </div>
      </div>
    </div>
  );
}
