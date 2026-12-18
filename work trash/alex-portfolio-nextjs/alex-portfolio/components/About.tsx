import { SKILLS, STATS } from "@/lib/site";

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-[1440px] scroll-mt-6 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
      <div className="glass-panel rounded-3xl p-6 shadow-lg sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">About Me</span>
            <h2 className="mt-2 font-heading text-3xl font-extrabold text-slate-900">Engineering with creative play.</h2>
          </div>
          <div className="space-y-6 lg:col-span-8">
            <p className="text-lg font-normal leading-relaxed text-slate-600">
              I am a software engineer with 4 years of hands-on experience building dynamic web applications and lightweight canvas games. I love working at the intersection of crisp UI systems, performant frontend architecture, and real-time interactive game mechanics.
            </p>
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Skills &amp; Tools</h3>
              <div className="flex flex-wrap gap-3">
                {SKILLS.map((s) => (
                  <span key={s} className="glass-pill rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">{s}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="glass-card rounded-2xl p-5 text-center">
                  <div className={`font-heading text-3xl font-extrabold ${s.color}`}>{s.value}</div>
                  <div className="mt-1 text-xs font-semibold text-slate-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
