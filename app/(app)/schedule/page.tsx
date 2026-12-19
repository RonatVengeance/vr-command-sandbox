import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { customerOf, mondayOf, fmtDate } from "@/lib/format";

export const metadata = { title: "Scheduling forecast" };
const DAYS = ["M", "T", "W", "R", "F"];

export default async function Schedule({ searchParams }: { searchParams: Promise<{ division?: string; offset?: string }> }) {
  const { division = "performance", offset = "0" } = await searchParams;
  const off = Number(offset) || 0;
  const d = db();
  const start = mondayOf(new Date()); start.setDate(start.getDate() + off * 7);
  const weeks = Array.from({ length: 9 }, (_, i) => { const w = new Date(start); w.setDate(w.getDate() + i * 7); return w; });
  const techs = d.staff.filter((s) => s.board);
  const jobs = d.jobs.filter((j) => j.division === division && j.buildDate && j.tech && !["delivered", "cancelled", "storage"].includes(j.stage));
  const weekKey = (dt: Date) => mondayOf(dt).toISOString().slice(0, 10);
  const closed = d.events.filter((e) => e.closed);
  const toSchedule = d.jobs.filter((j) => j.stage === "scheduled");
  const pill = (k: string) => <Link key={k} href={`/schedule?division=${k}`} className={`min-h-9 rounded-full border px-4 py-1.5 text-sm capitalize ${division === k ? "border-ink bg-ink font-semibold text-ground" : "border-line-strong text-ink-2 hover:bg-raised"}`}>{k}</Link>;
  return (
    <>
      <PageHeader title="Scheduling forecast" sub="Who's on which build, week by week" />
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3 sm:px-8">
        {pill("performance")}{pill("race")}
        <div className="ml-auto flex gap-3 text-sm">
          <Link className="underline-offset-4 hover:underline" href={`/schedule?division=${division}&offset=${off - 4}`}>← Earlier</Link>
          <Link className="underline-offset-4 hover:underline" href={`/schedule?division=${division}`}>This week</Link>
          <Link className="underline-offset-4 hover:underline" href={`/schedule?division=${division}&offset=${off + 4}`}>Later →</Link>
        </div>
      </div>
      {closed.length > 0 && <p className="px-5 pt-4 text-sm text-faint sm:px-8">Shop closed: {closed.map((e) => `${e.title}${e.startsOn ? ` (${fmtDate(e.startsOn, { month: "numeric", day: "numeric" })}${e.endsOn && e.endsOn !== e.startsOn ? ` to ${fmtDate(e.endsOn, { month: "numeric", day: "numeric" })}` : ""})` : ""}`).join(" · ")}</p>}
      <div className="overflow-x-auto p-5 sm:p-8">
        <table className="w-full min-w-[1300px] table-fixed border-separate border-spacing-1 text-left text-sm">
          <thead><tr><th className="w-24 px-2 py-1 font-medium text-faint">Tech</th>{weeks.map((w) => <th key={+w} className="px-2 py-1 font-medium text-faint">Week of {fmtDate(w, { month: "short", day: "numeric" })}</th>)}</tr></thead>
          <tbody>
            {techs.map((t) => (
              <tr key={t.id}>
                <th className="px-2 py-2 align-top font-display text-[15px] font-semibold">{t.board}</th>
                {weeks.map((w) => {
                  const here = jobs.filter((j) => j.tech === t.board && weekKey(new Date(j.buildDate! + "T12:00")) === w.toISOString().slice(0, 10));
                  const used = new Set(here.flatMap((j) => j.forecastDays ?? []));
                  const doubled = DAYS.filter((day) => here.filter((j) => j.forecastDays?.includes(day)).length > 1);
                  return (
                    <td key={+w} className={`rounded-lg p-1.5 align-top ${here.length ? "bg-panel" : "border border-dashed border-line-strong"}`}>
                      <div className="flex flex-col gap-1.5">
                        {here.map((j) => (
                          <div key={j.id} className="group rounded-md bg-raised px-2 py-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="flex gap-0.5" aria-label={j.forecastDays?.length ? j.forecastDays.join(", ") : "Days not set"}>
                                {j.forecastDays?.length ? DAYS.map((day) => <span key={day} className={`inline-block min-w-4 rounded-sm px-0.5 text-center text-[10px] font-semibold leading-4 ${j.forecastDays!.includes(day) ? (doubled.includes(day) ? "bg-bad-bg text-bad" : "bg-[#3b3d44] text-ink") : "text-[#55575e]"}`}>{day === "R" ? "T" : day}</span>) : <span className="text-[11px] text-faint">days?</span>}
                              </span>
                              <span className="text-[11px] text-faint">#{j.invoice}</span>
                            </div>
                            <Link href={`/jobs/${j.id}`} className="mt-0.5 block leading-snug hover:underline">{customerOf(j).name} - {[j.color, j.car].filter(Boolean).join(" ")}</Link>
                          </div>
                        ))}
                        <div className="flex items-center justify-between px-0.5">
                          {here.length ? <span className={`text-[11px] ${used.size >= 5 ? "text-ok" : "text-faint"}`}>{used.size}/5 days</span> : <span className="text-xs text-faint">Open</span>}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <section className="mt-4">
          <h2 className="mb-2 px-1 text-sm font-semibold text-warn">To be scheduled ({toSchedule.length})</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-1.5">
            {toSchedule.map((j) => (
              <div key={j.id} className="rounded-md border border-dashed border-[#5a4720] px-2 py-1.5">
                <span className="block text-xs text-faint">#{j.invoice}</span>
                <Link className="block leading-snug hover:underline" href={`/jobs/${j.id}`}>{customerOf(j).name} - {j.car}</Link>
                <span className="block truncate text-xs text-faint">{j.scope}</span>
              </div>
            ))}
          </div>
        </section>
        <p className="mt-3 text-sm text-faint">Set a build date and tech on the job to place it here. Red days are double-booked. (The live app also lets you drag entries between weeks; the sandbox doesn&apos;t yet.)</p>
      </div>
    </>
  );
}
