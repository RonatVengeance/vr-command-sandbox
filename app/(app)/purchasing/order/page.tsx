import Link from "next/link";
import { PageHeader, Pills, btnOutline, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { customerOf, money } from "@/lib/format";
import { setPartVendor, setPartStatus, orderParts } from "../../../actions";

export const metadata = { title: "Order today" };
const VIEWS: [string, string][] = [["order", "Order today"], ["on_order", "On order"], ["arrived", "Arrived"], ["shelf", "From shelf"], ["not_needed", "Not needed"]];
const VENDORS = ["Example Parts Co.", "Speed Supply", "Boost Warehouse", "Fuel Systems Direct", "Tune Shop Supply"];

export default async function BuildBoxes({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  const { tab = "order", q = "" } = await searchParams;
  const d = db();
  const s = q.toLowerCase();
  const parts = d.boxParts.filter((p) => { const j = d.jobs.find((x) => x.id === p.jobId)!; return !s || [j.invoice, customerOf(j).name].join(" ").toLowerCase().includes(s); });
  const view = parts.filter((p) => p.status === tab);
  const noVendor = view.filter((p) => !p.vendor);
  const byVendor = Object.entries(view.filter((p) => p.vendor).reduce<Record<string, typeof view>>((m, p) => ((m[p.vendor!] ??= []).push(p), m), {}));
  const jobLine = (jobId: string) => { const j = d.jobs.find((x) => x.id === jobId)!; return { j, c: customerOf(j) }; };
  return (
    <>
      <PageHeader title="Virtual build boxes" sub="Every physical part on each open build's invoice. Labor, tuning, fees, fuel, shop supplies and credits are left out." actions={<Link className="text-sm text-faint hover:text-ink" href="/purchasing">Tech parts requests →</Link>} />
      <Pills label="View" className="border-b border-line px-5 py-3 sm:px-8" items={VIEWS.map(([k, l]) => ({ href: `/purchasing/order?tab=${k}`, label: <>{l}<span className="ml-1 tabular-nums opacity-70">{parts.filter((p) => p.status === k).length}</span></>, active: k === tab }))} />
      <div className="flex max-w-5xl flex-col gap-4 p-5 sm:p-8">
        <form className="flex flex-wrap gap-2">
          <input type="hidden" name="tab" value={tab} />
          <input className="min-h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-ground px-3 text-sm sm:max-w-sm" type="search" placeholder="Search invoice # or customer" name="q" defaultValue={q} aria-label="Search build boxes by invoice number" />
          <button className={`${btnOutline} min-h-10`} type="submit">Search</button>
        </form>
        {view.length === 0 && <p className="text-sm text-faint">Nothing here.</p>}
        {noVendor.length > 0 && tab === "order" && (
          <section className="rounded-xl border border-warn/40 bg-panel">
            <h2 className="border-b border-line px-4 py-3 font-display text-lg font-semibold">Pick a vendor <span className="text-sm font-normal text-faint">· VR Command remembers it for that part</span></h2>
            <ul className="divide-y divide-line">
              {noVendor.map((p) => { const { j, c } = jobLine(p.jobId); return (
                <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-[1_1_260px]"><p className="font-semibold">{p.name}</p><p className="text-xs text-muted">#{j.invoice} · {c.name} · qty {p.qty}</p></div>
                  <form action={setPartVendor.bind(null, p.id)} className="flex gap-2">
                    <select className="min-h-10 max-w-60 rounded-lg border border-line-strong bg-ground px-2 text-sm" name="vendor" defaultValue="" aria-label={`Vendor for ${p.name}`}>
                      <option value="" disabled>Vendor…</option>{VENDORS.map((v) => <option key={v}>{v}</option>)}
                    </select>
                    <button className={`${btnSecondary} min-h-10 px-3`} type="submit">Set</button>
                  </form>
                  <form action={setPartStatus.bind(null, p.id, "shelf")}><button className="min-h-9 rounded-md border border-line-strong px-2 text-xs hover:bg-raised">From shelf</button></form>
                </li>
              ); })}
            </ul>
          </section>
        )}
        {byVendor.map(([vendor, ps]) => (
          <form key={vendor} action={orderParts.bind(null, vendor)} className="rounded-xl border border-line bg-panel">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
              <h2 className="min-w-0 flex-1 font-display text-lg font-semibold">{vendor}</h2>
              <span className="text-sm text-faint">{ps.length} part{ps.length > 1 ? "s" : ""} · about {money(ps.reduce((n, p) => n + p.cost * p.qty, 0))}</span>
            </div>
            <ul className="divide-y divide-line">
              {ps.map((p) => { const { j, c } = jobLine(p.jobId); return (
                <li key={p.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                  {tab === "order" && <input className="mt-1 size-5 accent-[#b61f24]" type="checkbox" name="p" value={p.id} aria-label={`Order ${p.name}`} defaultChecked />}
                  <div className="min-w-0 flex-[1_1_260px]">
                    <p className="font-semibold">{p.name}</p>
                    <p className="whitespace-pre-line text-xs text-faint">{p.description}</p>
                    <p className="mt-1 text-xs text-muted"><Link className="hover:underline" href={`/jobs/${j.id}`}>#{j.invoice} · {c.name}</Link> · {[j.color, j.year, j.car].filter(Boolean).join(" ")}</p>
                    {p.note && <p className="mt-1 text-xs font-semibold text-bad">Note: {p.note}</p>}
                  </div>
                  <label className="flex items-center gap-1 text-xs text-faint">Qty <input className="min-h-9 w-16 rounded-md border border-line-strong bg-ground px-2 text-sm text-ink" type="number" name={`qty_${p.id}`} defaultValue={p.qty} /></label>
                  <div className="flex gap-1">
                    {tab === "on_order" && <button className="min-h-9 rounded-md border border-line-strong px-2 text-xs hover:bg-raised" formAction={setPartStatus.bind(null, p.id, "arrived")}>Arrived</button>}
                    <button className="min-h-9 rounded-md border border-line-strong px-2 text-xs hover:bg-raised" formAction={setPartStatus.bind(null, p.id, "shelf")}>From shelf</button>
                    <button className="min-h-9 rounded-md px-2 text-xs text-faint hover:bg-raised" formAction={setPartStatus.bind(null, p.id, "not_needed")}>Not needed</button>
                  </div>
                </li>
              ); })}
            </ul>
            {tab === "order" && (
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
                <button className="min-h-11 rounded-lg bg-brand px-4 font-display font-semibold text-white hover:bg-brand-hover" type="submit">Create PO (sandbox, no QuickBooks)</button>
              </div>
            )}
          </form>
        ))}
      </div>
    </>
  );
}
