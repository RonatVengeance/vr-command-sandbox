import Link from "next/link";
import { PageHeader, Score } from "@/components/ui";
import { db } from "@/lib/db";

export const metadata = { title: "Reports" };
const PERIODS = ["Last week", "This month", "Last month", "This quarter", "Last quarter", "This year", "Last 12 months"];
const TABS = ["Overview", "Money", "Sales", "Shop", "Techs", "Customers"];

export default async function Reports({ searchParams }: { searchParams: Promise<{ p?: string; tab?: string }> }) {
  const { p = "This month", tab = "Overview" } = await searchParams;
  const d = db();
  const delivered = d.jobs.filter((j) => j.stage === "delivered").length;
  const won = d.leads.filter((l) => l.stage === "won").length;
  // Fake monthly revenue for the chart, by division
  const months = Array.from({ length: 12 }, (_, i) => { const x = new Date(); x.setMonth(x.getMonth() - 11 + i); return x.toLocaleString("en-US", { month: "short" }); });
  const perf = months.map((_, i) => 90 + ((i * 37) % 60));
  const race = months.map((_, i) => 20 + ((i * 23) % 25));
  const max = Math.max(...perf.map((v, i) => v + race[i]));
  return (
    <>
      <PageHeader title="Reports" sub={`${p} · compared with the period before (sample numbers)`} />
      <div className="flex flex-col gap-3 border-b border-line px-5 py-3 sm:px-8">
        <nav className="flex flex-wrap gap-1.5" aria-label="Period">
          {PERIODS.map((x) => <Link key={x} href={`/reports?p=${x}&tab=${tab}`} className={`min-h-9 rounded-full border px-3.5 py-1.5 text-sm ${x === p ? "border-ink bg-ink font-semibold text-ground" : "border-line-strong text-ink-2 hover:bg-raised"}`}>{x}</Link>)}
        </nav>
        <nav className="flex gap-1 overflow-x-auto" aria-label="Report">
          {TABS.map((x) => <Link key={x} href={`/reports?p=${p}&tab=${x}`} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${x === tab ? "bg-brand/20 font-semibold text-ink shadow-[inset_0_-2px_0_#b61f24]" : "text-muted hover:bg-raised hover:text-ink"}`}>{x}</Link>)}
        </nav>
      </div>
      <div className="flex max-w-6xl flex-col gap-8 p-5 sm:p-8">
        <section className="flex flex-col gap-3">
          <div><h2 className="font-display text-lg font-semibold tracking-wide">The scorecard</h2><p className="text-sm text-faint">Arrows compare with the period before. All figures are sample data.</p></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Score label="Revenue (P&L)" value="$128k" sub={<><span className="text-xs font-semibold text-ok">▲12%</span><span>vs period before</span></>} />
            <Score label="Gross margin" value="34%" sub={<><span className="text-xs font-semibold text-ok">▲2.1 pts</span><span>$43k gross profit</span></>} />
            <Score label="Cars delivered" value={delivered} sub={<span>last 30 days</span>} />
            <Score label="Leads won" value={won} sub={<span>from the sales board</span>} />
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <div><h2 className="font-display text-lg font-semibold tracking-wide">Revenue by division, last 12 months</h2><p className="text-sm text-faint">From QuickBooks invoices, by Location (sample numbers in the sandbox).</p></div>
          <figure className="flex flex-col gap-2">
            <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-brand" />Performance</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-info" />Race</span>
            </figcaption>
            <div className="overflow-x-auto">
              <svg viewBox="0 0 600 220" className="w-full min-w-[560px]">
                {months.map((m, i) => {
                  const x = 20 + i * 48; const h1 = (perf[i] / max) * 180; const h2 = (race[i] / max) * 180;
                  return (
                    <g key={i}>
                      <rect x={x} y={195 - h1 - h2} width="30" height={h2} rx="2" fill="var(--color-info)" />
                      <rect x={x} y={195 - h1} width="30" height={h1} rx="2" fill="var(--color-brand)" />
                      <text x={x + 15} y="212" textAnchor="middle" fontSize="11" fill="var(--color-faint)">{m}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </figure>
        </section>
        {tab !== "Overview" && <p className="rounded-xl border border-dashed border-line-strong p-6 text-sm text-faint">The {tab} report isn&apos;t filled in yet in the sandbox.</p>}
      </div>
    </>
  );
}
