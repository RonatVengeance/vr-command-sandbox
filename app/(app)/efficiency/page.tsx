import Link from "next/link";
import { PageHeader, Panel, Pills } from "@/components/ui";
import { db } from "@/lib/db";
import { mondayOf, fmtDate, customerOf } from "@/lib/format";
import { techWeek, round } from "@/lib/hours";

export const metadata = { title: "Efficiency" };

export default async function Efficiency({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p = "week" } = await searchParams;
  const d = db();
  const techs = d.staff.filter((s) => s.board);
  const stats = techs.map((t) => ({ t, ...techWeek(t.board!) }));
  const billed = round(stats.reduce((n, s) => n + s.billed, 0));
  const clocked = round(stats.reduce((n, s) => n + s.clocked, 0));
  const eff = clocked ? round((billed / clocked) * 100) : 0;
  const finished = d.jobs.filter((j) => ["ready_for_delivery", "delivered"].includes(j.stage) && j.tech).slice(0, 6);
  const maxH = Math.max(1, ...stats.map((s) => Math.max(s.billed, s.clocked)));
  const misc = d.time.filter((t) => t.bucket);
  return (
    <>
      <PageHeader title="Efficiency" sub={`Week of ${fmtDate(mondayOf(new Date()))}`} />
      <div className="flex flex-col gap-6 p-5 sm:p-8">
        <Pills label="Period" items={[{ href: "/efficiency?p=week", label: "Week", active: p === "week" }, { href: "/efficiency?p=month", label: "Month", active: p === "month" }]} />
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {[["Efficiency", <span key="e" className={eff >= 100 ? "text-ok" : "text-warn"}>{eff}%</span>, "Billed hours ÷ clocked hours"], ["Hours billed", `${billed}h`, "On jobs worked this week"], ["Hours clocked", `${clocked}h`, "From the time clock"], ["Techs clocked in", stats.filter((s) => s.clocked > 0).length, `of ${techs.length}`], ["Jobs finished", finished.length, "Sent to tuning or delivery"]].map(([l, v, s]) => (
            <div key={String(l)} className="rounded-xl border border-line bg-panel p-4">
              <dt className="text-sm text-faint">{l}</dt>
              <dd className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</dd>
              <dd className="mt-1 text-xs text-faint">{s}</dd>
            </div>
          ))}
        </dl>
        <section className="rounded-xl border border-line bg-panel">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="font-display text-lg font-semibold">This week so far <span className="text-sm font-normal text-faint">· {round(stats.reduce((n, s) => n + s.onCars, 0))}h on cars</span></h2>
            <span className="text-xs text-faint">Sample time clock</span>
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((s) => (
              <div key={s.t.id} className="flex flex-col gap-2 bg-panel p-4">
                <div className="flex items-baseline justify-between gap-2"><span className="font-display text-base font-semibold">{s.t.board}</span><span className="font-display text-2xl font-bold tabular-nums">{s.clocked}h</span></div>
                <span className="text-xs text-faint">Clocked out</span>
                <ul className="flex flex-col gap-2">
                  {s.jobs.map((j) => {
                    const h = round(s.entries.filter((e) => e.jobId === j.id).reduce((n, e) => n + e.hours, 0));
                    const used = j.clockedHours; const over = j.billedHours !== null && used > j.billedHours;
                    return (
                      <li key={j.id} className="text-sm">
                        <div className="flex items-baseline justify-between gap-2"><Link className="min-w-0 truncate hover:underline" href={`/jobs/${j.id}`}>#{j.invoice} {customerOf(j).name}</Link><span className="whitespace-nowrap tabular-nums text-ink-2">{h}h</span></div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-raised"><div className={`h-full rounded-full ${over ? "bg-bad" : "bg-ok"}`} style={{ width: `${Math.min(100, j.billedHours ? (used / j.billedHours) * 100 : 0)}%` }} /></div>
                        <span className="text-xs text-faint">{used}h of {j.billedHours ?? "?"}h billed used{over ? " · over" : ""} · {j.car}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <Panel>
          <figure className="flex flex-col gap-3">
            <figcaption className="flex flex-wrap items-start justify-between gap-3">
              <span><span className="block font-display text-[17px] font-semibold tracking-wide">Technician benchmark</span><span className="text-sm text-faint">Hours billed vs hours clocked, with each tech&apos;s efficiency</span></span>
              <span className="flex flex-wrap gap-4 text-sm text-ink-2"><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-brand" />Hours billed</span><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#5a5d66]" />Hours clocked</span></span>
            </figcaption>
            <div className="-mx-1 overflow-x-auto px-1">
              <svg viewBox="0 0 640 220" className="h-auto w-full min-w-[640px]">
                {stats.map((s, i) => {
                  const x = 20 + i * 76; const hb = (s.billed / maxH) * 160; const hc = (s.clocked / maxH) * 160;
                  return (
                    <g key={s.t.id}>
                      <rect x={x} y={180 - hb} width="26" height={hb} rx="2" fill="var(--color-brand)" />
                      <rect x={x + 28} y={180 - hc} width="26" height={hc} rx="2" fill="#5a5d66" />
                      <text x={x + 27} y={180 - Math.max(hb, hc) - 6} textAnchor="middle" fontSize="11" fill="var(--color-ink-2)">{s.eff}%</text>
                      <text x={x + 27} y="200" textAnchor="middle" fontSize="12" fill="var(--color-faint)">{s.t.board}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </figure>
        </Panel>
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-[17px] font-semibold tracking-wide">Technicians</h2><span className="text-sm text-faint">Tap a tech to see their jobs</span></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stats.map((s) => (
              <Link key={s.t.id} className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4 hover:bg-raised" href={`/tech?t=${s.t.board}`}>
                <span className="flex items-start justify-between gap-2">
                  <span><span className="block font-semibold">{s.t.board}</span><span className="text-xs text-faint">{s.jobs.length} active</span></span>
                  <span className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${s.eff >= 100 ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"}`}>{s.eff >= 100 ? "↗" : "↘"}{s.eff}% eff</span>
                </span>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg bg-raised p-3 text-sm">
                  <div><dt className="text-xs text-faint">Billed</dt><dd className="font-semibold tabular-nums">{s.billed}h</dd></div>
                  <div><dt className="text-xs text-faint">Clocked</dt><dd className="font-semibold tabular-nums">{s.clocked}h</dd></div>
                </dl>
                <span className="flex justify-between text-sm text-info"><span>View jobs</span><span>›</span></span>
              </Link>
            ))}
          </div>
        </section>
        <Panel title="Shop time">
          <p className="mb-2 text-sm text-faint">VR Performance needs a reason to clock in; MISC Projects needs notes to clock out.</p>
          <ul className="flex flex-col divide-y divide-line text-sm">
            {misc.length === 0 && <li className="py-2 text-faint">No shop time this week.</li>}
            {misc.map((m) => <li key={m.id} className="flex flex-col gap-0.5 py-2"><span><span className="font-semibold">{m.staff}</span> · {m.bucket} · {m.hours}h<span className="text-faint"> · {fmtDate(m.day, { weekday: "short", month: "short", day: "numeric" })}</span></span><span className={m.reason ? "text-ink-2" : "text-faint italic"}>{m.reason ?? "No reason given"}</span></li>)}
          </ul>
        </Panel>
      </div>
    </>
  );
}
