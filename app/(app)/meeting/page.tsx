import Link from "next/link";
import { PageHeader, btnOutline, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { fmtDate, IN_SHOP } from "@/lib/format";
import { techWeek, round } from "@/lib/hours";

export const metadata = { title: "Admin meeting" };
const AGENDA = ["Scorecard", "Wins & shout-outs", "Staff notes", "Shop board", "Parts & purchasing", "Sales", "Customers", "Media", "Money", "Tasks review", "New tasks", "Wrap-up"];

export default async function Meeting({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s = "1" } = await searchParams;
  const i = Math.min(Math.max(Number(s) || 1, 1), AGENDA.length);
  const d = db();
  const next = new Date(); next.setDate(next.getDate() + ((8 - next.getDay()) % 7 || 7));
  const techs = d.staff.filter((x) => x.board).map((x) => techWeek(x.board!));
  const billed = round(techs.reduce((n, t) => n + t.billed, 0)); const clocked = round(techs.reduce((n, t) => n + t.clocked, 0));
  const tiles: [string, string, string][] = [
    ["Tech efficiency", clocked ? `${round((billed / clocked) * 100)}%` : "—", `${billed} h billed vs ${clocked} h clocked`],
    ["Performance cars on property", String(d.jobs.filter((j) => IN_SHOP.includes(j.stage) && j.division === "performance").length), "Sample data"],
    ["Open tasks", String(d.tasks.filter((t) => !t.done).length), "From the Tasks tab"],
    ["Parts to order", String(d.boxParts.filter((p) => p.status === "order").length), "From build boxes"],
  ];
  return (
    <>
      <PageHeader title="Admin meeting" sub={`${fmtDate(next, { weekday: "long", month: "long", day: "numeric" })} · 9:00 AM`}
        actions={<><span className={`${btnOutline} min-h-10`}>← Week before</span><span className={`${btnOutline} min-h-10`}>Week after →</span><Link className={`${btnSecondary} min-h-10`} href="/tasks">Tasks</Link></>} />
      <div className="flex min-w-0 flex-col md:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-rail p-2 md:sticky md:top-0 md:h-[calc(100dvh-90px)] md:w-60 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-3" aria-label="Agenda">
          {AGENDA.map((a, k) => (
            <Link key={a} href={`/meeting?s=${k + 1}`} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm ${k + 1 === i ? "bg-brand/20 font-semibold text-ink" : "text-muted hover:bg-raised hover:text-ink"}`}>
              <span className="w-5 text-right text-xs tabular-nums text-faint">{k + 1}</span><span className="whitespace-nowrap md:whitespace-normal">{a}</span>
              {a === "Staff notes" && d.meetingNotes.length > 0 && <span className="ml-auto rounded-full bg-brand px-1.5 text-xs text-white">{d.meetingNotes.length}</span>}
            </Link>
          ))}
        </nav>
        <section className="min-w-0 flex-1 p-5 sm:p-8">
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-wide text-faint">{i} of {AGENDA.length}{i === 1 ? " · Automatic" : ""}</p><h2 className="font-display text-3xl font-bold tracking-wide">{AGENDA[i - 1]}</h2></div>
          </div>
          {i === 1 && (
            <>
              <p className="mb-4 max-w-3xl text-sm text-faint">Filled in automatically from VR Command: the shop board, the time clock, build boxes, the Tasks tab and the wins.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {tiles.map(([l, v, sub]) => <div key={l} className="rounded-xl border border-line bg-panel p-4"><p className="text-xs uppercase tracking-wide text-faint">{l}</p><p className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</p><p className="mt-1 text-xs text-faint">{sub}</p></div>)}
              </div>
            </>
          )}
          {i === 3 && (
            <ul className="flex flex-col gap-3">
              {d.meetingNotes.map((n) => <li key={n.id} className="rounded-xl border border-line bg-panel p-4"><p className="text-xs uppercase tracking-wide text-faint">{n.kind} · {n.area} · {n.urgency}</p><p className="mt-1 text-ink-2">{n.body}</p><p className="mt-1 text-xs text-faint">From {n.from}</p></li>)}
            </ul>
          )}
          {i !== 1 && i !== 3 && <p className="rounded-xl border border-dashed border-line-strong p-6 text-sm text-faint">This slide isn&apos;t filled in yet in the sandbox.</p>}
          <div className="mt-10 flex justify-between gap-3 border-t border-line pt-4">
            {i > 1 ? <Link className={btnOutline} href={`/meeting?s=${i - 1}`}>← {AGENDA[i - 2]}</Link> : <span />}
            {i < AGENDA.length && <Link className={btnOutline} href={`/meeting?s=${i + 1}`}>{AGENDA[i]} →</Link>}
          </div>
        </section>
      </div>
    </>
  );
}
