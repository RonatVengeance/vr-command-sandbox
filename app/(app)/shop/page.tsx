import Link from "next/link";
import { PageHeader, Badge, tagTone, btnSecondary } from "@/components/ui";
import { JobControls } from "@/components/JobControls";
import { db } from "@/lib/db";
import { STAGES, customerOf, fmtDate, daysBetween, IN_SHOP } from "@/lib/format";

export const metadata = { title: "Shop board" };

export default async function Shop({ searchParams }: { searchParams: Promise<{ division?: string; q?: string }> }) {
  const { division = "all", q = "" } = await searchParams;
  const d = db();
  const s = q.toLowerCase();
  const jobs = d.jobs.filter((j) => j.stage !== "cancelled" && (division === "all" || j.division === division) && (!s || [j.invoice, j.car, j.tech, customerOf(j).name].join(" ").toLowerCase().includes(s)));
  const count = (f: (st: string) => boolean) => jobs.filter((j) => f(j.stage)).length;
  const sub = `${count((x) => IN_SHOP.includes(x as never))} in the shop · ${count((x) => x === "storage")} in storage · ${count((x) => x === "booked")} scheduled · ${count((x) => x === "scheduled")} to be scheduled · ${count((x) => x === "delivered")} delivered (last 30 days)`;
  const pill = (k: string, l: string) => (
    <Link key={k} href={`/shop?division=${k}`} className={`min-h-9 rounded-full border px-4 py-1.5 text-sm ${division === k ? "border-ink bg-ink font-semibold text-ground" : "border-line-strong text-ink-2 hover:bg-raised"}`}>{l}</Link>
  );
  return (
    <>
      <PageHeader title="Shop board" sub={sub} actions={<Link className={btnSecondary} href="/schedule">Forecast</Link>} />
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3 sm:px-8">
        <nav className="flex gap-1.5" aria-label="Division">{pill("all", "All")}{pill("performance", "Performance")}{pill("race", "Race")}</nav>
        <form className="ml-auto flex gap-2" role="search">
          <input type="hidden" name="division" value={division} />
          <label className="sr-only">Find a job</label>
          <input className="min-h-9 w-64 rounded-lg border border-line-strong bg-ground px-3 text-sm" type="search" placeholder="Invoice, customer, car, tech" name="q" defaultValue={q} />
        </form>
      </div>
      <div className="overflow-x-auto px-5 py-5 sm:px-8">
        <div className="flex min-w-max items-start gap-3">
          {STAGES.map((st) => {
            const col = jobs.filter((j) => j.stage === st.key).sort((a, b) => (a.buildDate ?? "").localeCompare(b.buildDate ?? ""));
            return (
              <section key={st.key} className="flex w-64 flex-none flex-col gap-2.5 rounded-xl border border-line bg-rail p-3" aria-label={st.label}>
                <div className="flex items-baseline justify-between px-1">
                  <h2 className="font-display text-[13px] font-semibold uppercase tracking-wider">{st.label}</h2>
                  <span className="text-sm text-faint">{col.length}</span>
                </div>
                {col.map((j) => {
                  const c = customerOf(j);
                  const past = j.buildDate ? daysBetween(j.buildDate) : 0;
                  return (
                    <article key={j.id} className="flex flex-col gap-2 rounded-lg border border-line bg-raised p-3">
                      <Link className="flex flex-col gap-1.5" href={`/jobs/${j.id}`}>
                        <span className="flex justify-between text-xs text-faint"><span className="tabular-nums">#{j.invoice}</span><span>{j.division === "race" ? "Race" : "Perf."}</span></span>
                        <span className="text-[15px] font-semibold leading-snug hover:underline">{[j.color, j.car].filter(Boolean).join(" ")}</span>
                        <span className="text-sm text-muted">{c.name}{j.scope ? ` · ${j.scope}` : ""}</span>
                      </Link>
                      <div className="flex flex-wrap gap-1.5">
                        {j.tech && st.key !== "delivered" && <Badge>{j.tech}</Badge>}
                        {j.returning && <Badge tone="info">Returning</Badge>}
                        {j.tags.map((t) => <Badge key={t} tone={tagTone(t)}>{t}</Badge>)}
                        {j.statusNote && <Badge tone="warn">{j.statusNote}</Badge>}
                      </div>
                      {j.buildDate && st.key === "booked" && (
                        <p className="flex justify-between border-t border-line pt-2 text-xs">
                          <span className="font-semibold text-ink">Build {fmtDate(j.buildDate)}</span>
                          <span className="text-faint">{past > 0 ? `${past} days past` : past === 0 ? "today" : `in ${-past} days`}</span>
                        </p>
                      )}
                      <JobControls id={j.id} stage={j.stage} car={[j.color, j.car].filter(Boolean).join(" ")} showSchedule={st.key === "scheduled"} />
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
