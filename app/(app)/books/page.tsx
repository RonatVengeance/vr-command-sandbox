import Link from "next/link";
import { PageHeader, Score } from "@/components/ui";
import { db } from "@/lib/db";
import { money } from "@/lib/format";

export const metadata = { title: "Books" };
const TABS = ["Ready to bill", "Bills that look unpaid", "Clean-up"];

export default async function Books({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "Ready to bill" } = await searchParams;
  const d = db();
  const arrived = d.boxParts.filter((p) => p.status === "arrived").length;
  return (
    <>
      <PageHeader title="Books" sub="Bills, purchase orders and clean-up for QuickBooks." />
      <div className="flex gap-1 overflow-x-auto border-b border-line px-5 py-3 sm:px-8">
        {TABS.map((t) => <Link key={t} href={`/books?tab=${t}`} className={`${t === tab ? "border border-brand/60 bg-brand/15 text-ink" : "text-ink-2 hover:text-ink"} whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold`}>{t}</Link>)}
      </div>
      <div className="flex flex-col gap-6 p-5 sm:p-8">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Score label="Ready to bill" value={`${arrived} POs`} sub={<span>every part arrived</span>} />
          <Score label="Partly arrived" value="0 POs" sub={<span>waiting on parts</span>} />
          <Score label="Other open POs" value={`${d.openPOs.length} POs`} sub={<span>made in QuickBooks</span>} />
          <Score label="Unpaid bills" value="0" sub={<span>that look unpaid</span>} />
        </div>
        {tab === "Ready to bill" ? (
          <>
            <section className="flex flex-col gap-3">
              <div><h2 className="font-display text-lg font-semibold tracking-wide">Ready to bill</h2><p className="text-sm text-faint">Purchasing marked every part on these POs as arrived. Enter the vendor&apos;s bill and it&apos;s linked to the PO and the build.</p></div>
              <p className="text-sm text-faint">Nothing waiting. New POs from build boxes land here once their parts arrive.</p>
            </section>
            <section className="flex flex-col gap-3">
              <div><h2 className="font-display text-lg font-semibold tracking-wide">Other open POs</h2><p className="text-sm text-faint">Made in QuickBooks (not from a build box), so VR Command can&apos;t tell if the parts are here.</p></div>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="bg-raised text-xs uppercase tracking-wide text-faint"><tr><th className="px-3 py-2 text-left font-semibold">PO</th><th className="px-3 py-2 text-left font-semibold">Vendor</th><th className="px-3 py-2 text-right font-semibold">PO total</th><th className="px-3 py-2" /></tr></thead>
                  <tbody>
                    {d.openPOs.map((b) => (
                      <tr key={b.id} className="border-t border-line">
                        <td className="px-3 py-2">{b.po}</td><td className="px-3 py-2">{b.vendor}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{b.total === null ? <span className="text-faint">no cost on PO</span> : money(b.total)}</td>
                        <td className="px-3 py-2 text-right"><span className="inline-flex min-h-9 items-center whitespace-nowrap rounded-lg border border-line-strong bg-raised px-3 text-xs font-semibold opacity-60" title="Not connected to QuickBooks in the sandbox">Enter bill</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : <p className="text-sm text-faint">Nothing here in the sandbox. In the live app this tab is read from QuickBooks.</p>}
      </div>
    </>
  );
}
