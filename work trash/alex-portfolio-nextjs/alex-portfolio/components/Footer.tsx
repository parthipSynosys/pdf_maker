import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer id="contact" className="mx-auto max-w-[1440px] scroll-mt-6 px-5 pb-16 pt-8 sm:px-8 lg:px-12">
      <div className="glass-panel rounded-3xl p-6 shadow-lg sm:p-10">
        <div className="grid gap-8 border-b border-indigo-100/80 pb-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 text-[10px] font-bold text-white">✦</span>
              <span className="font-heading text-xl font-bold tracking-tight text-indigo-950">{SITE.handle}</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-500">
              Developer and game creator dedicated to snappy code, clean user experience, and playful interactive web applications.
            </p>
          </div>
          <div className="md:col-span-4">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Explore</h4>
            <ul className="space-y-2 text-sm font-medium text-slate-600">
              <li><a href="#about" className="transition-colors hover:text-indigo-600">About</a></li>
              <li><a href="#arcade" className="transition-colors hover:text-indigo-600">Arcade Arena</a></li>
              <li><a href="#wall" className="transition-colors hover:text-indigo-600">Pixel Wall</a></li>
              <li><a href="#projects" className="transition-colors hover:text-indigo-600">Selected Projects</a></li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Social</h4>
            <div className="flex items-center gap-3">
              {SITE.socials.map((s) => (
                <a
                  key={s.title}
                  href={s.href}
                  title={s.title}
                  aria-label={s.title}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-indigo-700 shadow-sm transition-all hover:bg-white"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-6 text-xs font-medium text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</div>
          <a href="#" className="text-indigo-600 transition-colors hover:text-indigo-800">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
