import { MISSION, VISION, CORE_VALUES } from "@/lib/company";

export function WhoWeAre() {
  return (
    <section aria-label="Who we are" className="flex flex-col gap-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel p-5">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand">Mission</p>
          {MISSION.map((p, i) => (
            <p key={i} className={`mt-2 text-[15px] leading-relaxed ${i === MISSION.length - 1 ? "font-semibold text-ink" : "text-ink-2"}`}>{p}</p>
          ))}
        </div>
        <div className="rounded-xl border border-line bg-panel p-5">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand">Vision</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{VISION}</p>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-panel p-5">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand">Core values</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {CORE_VALUES.map((v) => (
            <li key={v.name} className="flex flex-col gap-1.5 rounded-lg bg-raised p-4 shadow-[inset_3px_0_0_#b61f24]">
              <h3 className="font-display text-[15px] font-bold uppercase tracking-wide">{v.name}</h3>
              <p className="text-sm leading-relaxed text-ink-2">{v.body}</p>
              {v.tagline && <p className="text-sm font-semibold text-ink">{v.tagline}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
