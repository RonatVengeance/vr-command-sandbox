import Link from "next/link";
import { PageHeader, Badge, tagTone, Pills, btnPrimary, btnSecondary } from "@/components/ui";
import { LeadControls, Revive } from "@/components/LeadControls";
import { db } from "@/lib/db";
import { LEAD_STAGES } from "@/lib/format";

export const metadata = { title: "Sales" };

export default async function Sales({ searchParams }: { searchParams: Promise<{ view?: string; q?: string }> }) {
  const { view = "board", q = "" } = await searchParams;
  const d = db();
  const s = q.toLowerCase();
  const leads = d.leads.filter((l) => !s || [l.name, l.phone, l.email, l.car].join(" ").toLowerCase().includes(s));
  const open = leads.filter((l) => !["won", "dead"].includes(l.stage));
  const dead = leads.filter((l) => l.stage === "dead");
  const reasons = Object.entries(dead.reduce<Record<string, number>>((m, l) => ((m[l.deadReason ?? "Other"] = (m[l.deadReason ?? "Other"] ?? 0) + 1), m), {}));
  return (
    <>
      <PageHeader title="Sales" sub={`${open.length} open · ${leads.filter((l) => l.stage === "won").length} won in the last 21 days`}
        actions={<span className="flex flex-wrap items-center gap-2"><span className={btnSecondary}>Proposals</span><button className="min-h-11 rounded-lg border border-line-strong px-4 text-sm font-semibold opacity-60" disabled title="No QuickBooks in the sandbox">Check QuickBooks</button><Link className={btnPrimary} href="/sales/new">New lead</Link></span>} />
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3 sm:px-8">
        <Pills label="View" items={[{ href: "/sales?view=board", label: "Board", active: view === "board" }, { href: "/sales?view=list", label: "List", active: view === "list" }]} />
        <form className="ml-auto flex flex-wrap gap-2" role="search"><input type="hidden" name="view" value={view} /><label className="sr-only">Find a lead</label><input className="min-h-9 w-56 rounded-lg border border-line-strong bg-ground px-3 text-sm" type="search" placeholder="Name, phone, email, car" name="q" defaultValue={q} /></form>
      </div>
      {view === "list" ? (
        <div className="overflow-x-auto p-5 sm:p-8">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-faint"><tr><th className="py-2 pr-3 font-medium">Name</th><th className="py-2 pr-3 font-medium">Car</th><th className="py-2 pr-3 font-medium">Stage</th><th className="py-2 pr-3 font-medium">Source</th><th className="py-2 font-medium">Age</th></tr></thead>
            <tbody>{leads.map((l) => <tr key={l.id} className="border-t border-line"><td className="py-2 pr-3 font-semibold">{l.name}</td><td className="py-2 pr-3 text-ink-2">{l.car}</td><td className="py-2 pr-3">{l.stage === "dead" ? "Dead" : LEAD_STAGES.find((x) => x.key === l.stage)?.label}</td><td className="py-2 pr-3 text-ink-2">{l.source} · {l.owner}</td><td className="py-2 text-faint">{l.ageDays}d</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto px-5 py-5 sm:px-8">
          <div className="flex min-w-max items-start gap-3">
            {LEAD_STAGES.map((st) => {
              const col = leads.filter((l) => l.stage === st.key);
              return (
                <section key={st.key} className="flex w-64 flex-none flex-col gap-2.5 rounded-xl border border-line bg-rail p-3" aria-label={st.label}>
                  <div className="flex items-baseline justify-between px-1"><h2 className="font-display text-[13px] font-semibold uppercase tracking-wider">{st.label}</h2><span className="text-sm text-faint">{col.length}</span></div>
                  {col.length === 0 && <p className="px-1 py-4 text-center text-sm text-faint">Nothing here</p>}
                  {col.map((l) => (
                    <article key={l.id} className="flex flex-col gap-2 rounded-lg border border-line bg-raised p-3">
                      <div className="flex flex-col gap-1">
                        <span className="flex justify-between gap-2 text-xs text-faint"><span>{l.source} · {l.owner}</span><span>{l.ageDays}d</span></span>
                        <span className="text-[15px] font-semibold leading-snug">{l.name}</span>
                        <span className="text-sm text-muted">{l.car}</span>
                      </div>
                      {l.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{l.tags.map((t) => <Badge key={t} tone={tagTone(t)}>{t}</Badge>)}</div>}
                      <div className="flex gap-3 text-xs"><a className="text-ink-2 underline-offset-2 hover:underline" href={`tel:${l.phone.replace(/\D/g, "")}`}>{l.phone}</a><a className="text-ink-2 underline-offset-2 hover:underline" href={`mailto:${l.email}`}>Email</a></div>
                      <LeadControls id={l.id} name={l.name} stage={l.stage} inQB={l.inQuickBooks} />
                    </article>
                  ))}
                </section>
              );
            })}
            <section className="flex w-44 flex-none flex-col gap-2 rounded-xl border border-dashed border-line p-3" aria-label="Dead leads">
              <div className="flex items-baseline justify-between px-1"><h2 className="font-display text-[13px] font-semibold uppercase tracking-wider text-faint">Dead leads</h2><span className="text-sm text-faint">{dead.length}</span></div>
              <p className="px-1 text-xs text-faint">Last 90 days</p>
              <ul className="flex flex-col gap-1 px-1 text-sm text-ink-2">{reasons.map(([r, n]) => <li key={r} className="flex justify-between gap-2"><span>{r}</span><span className="tabular-nums text-faint">{n}</span></li>)}</ul>
              <ul className="flex flex-col gap-2 border-t border-line px-1 pt-2">{dead.map((l) => <li key={l.id} className="flex flex-col gap-1"><span className="truncate text-sm font-semibold text-ink-2">{l.name}</span><Revive id={l.id} /></li>)}</ul>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
