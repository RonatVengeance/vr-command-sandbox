import Link from "next/link";
import { PageHeader, Panel, Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { mondayOf, fmtDate, money, stageLabel } from "@/lib/format";
import { techWeek, round } from "@/lib/hours";

export const metadata = { title: "Pay sheet" };

export default function Pay() {
  const d = db();
  const mon = mondayOf(new Date()); mon.setDate(mon.getDate() - 7); const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
  const techs = d.staff.filter((s) => s.board);
  return (
    <>
      <PageHeader title="Pay sheet" sub={`Flat-rate plan · week of ${fmtDate(mon, { month: "short", day: "numeric" })} – ${fmtDate(sun, { month: "short", day: "numeric" })} (Mon–Sun)`} />
      <div className="flex flex-col gap-5 p-5 sm:p-8">
        <p className="text-sm text-ink-2">Every Monday: check each tech&apos;s builds below, fix anything that&apos;s off, then <b>Mark reviewed</b>. The tech signs off on My jobs by end of day, and once everyone has signed the week goes to the bookkeeper. A flat-rate job pays the hours worked on it each week, up to what&apos;s left of its billed hours. (Sandbox: pay math is simplified and uses sample rates.)</p>
        {techs.map((t) => {
          const w = techWeek(t.board!);
          const flag = round(Math.min(w.billed, w.onCars * 1.1), 2);
          const gross = flag * t.payRate;
          return (
            <Panel key={t.id} title={<span className="flex flex-wrap items-center gap-3">{t.board}<span className="font-display text-2xl">{money(gross)}</span><Badge tone="warn">Needs review</Badge></span>}>
              <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
                <table className="w-full text-sm tabular-nums">
                  <tbody>
                    <tr className="border-t border-line"><td className="py-1.5 pr-3 text-ink-2">Flag hours (F)<div className="text-xs text-faint">{flag} h × {money(t.payRate)} × 1.00</div></td><td className="py-1.5 text-right font-semibold">{flag} h</td></tr>
                    <tr className="border-t border-line-strong"><td className="py-2 font-semibold">Gross</td><td className="py-2 text-right font-display text-lg">{money(gross)}</td></tr>
                    <tr><td className="pt-1 text-xs text-faint" colSpan={2}>Clocked {w.clocked} h over {w.days} days</td></tr>
                  </tbody>
                </table>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="text-left text-xs text-faint"><tr><th className="py-1 pr-2 font-normal">Build</th><th className="py-1 font-normal">Stage</th><th className="py-1 font-normal">Plan</th><th className="py-1 text-right font-normal">Hours</th></tr></thead>
                    <tbody>
                      {w.jobs.map((j) => (
                        <tr key={j.id} className="border-t border-line align-top">
                          <td className="py-1.5 pr-2"><Link className="font-semibold underline-offset-2 hover:underline" href={`/jobs/${j.id}`}>#{j.invoice}</Link> <span className="text-ink-2">{j.car}</span></td>
                          <td className="py-1.5 pr-2 text-ink-2">{stageLabel(j.stage)}</td>
                          <td className="py-1.5 pr-2">Flat rate · in progress</td>
                          <td className="py-1.5 text-right tabular-nums">{round(w.entries.filter((e) => e.jobId === j.id).reduce((n, e) => n + e.hours, 0), 2)} flag</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                <button className="min-h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50" disabled title="Not wired up in the sandbox">Mark reviewed</button>
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
