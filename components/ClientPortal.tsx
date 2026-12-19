import Link from "next/link";
import { PageHeader, Panel, Badge } from "@/components/ui";
import { CopyButton, JumpSelect } from "@/components/ClientBits";
import { db } from "@/lib/db";
import { customerOf, minutesAgo, stageLabel, IN_SHOP } from "@/lib/format";

export function ClientPortal({ q = "", noGarage = false }: { q?: string; noGarage?: boolean }) {
  const d = db();
  const s = q.toLowerCase();
  const custs = d.customers.filter((c) => !c.removed);
  const jobsOf = (id: string) => d.jobs.filter((j) => j.customerId === id && j.stage !== "cancelled");
  const matches = custs.filter((c) => !s || [c.name, c.phone, c.email, ...jobsOf(c.id).flatMap((j) => [j.car, j.invoice])].join(" ").toLowerCase().includes(s));
  const garages = matches.filter((c) => (noGarage ? !c.hasGarage : c.hasGarage)).sort((a, b) => (a.lastActiveMinutesAgo ?? 1e9) - (b.lastActiveMinutesAgo ?? 1e9));
  const recent = custs.filter((c) => c.lastActiveMinutesAgo !== null).sort((a, b) => a.lastActiveMinutesAgo! - b.lastActiveMinutesAgo!).slice(0, 25);
  const inShop = d.jobs.filter((j) => IN_SHOP.includes(j.stage));
  const booked = d.jobs.filter((j) => j.stage === "booked");
  const opt = (j: (typeof d.jobs)[number]) => ({ value: `/customers/${j.customerId}/garage/${j.id}`, label: `${customerOf(j).name} · ${[j.color, j.car].filter(Boolean).join(" ")} (#${j.invoice})` });
  return (
    <>
      <PageHeader title="Client Portal" sub="Every customer, their garage, and what they're up to" actions={<span className="text-sm text-ink-2 underline">Garage feedback</span>} />
      <div className="flex flex-col gap-5 p-5 sm:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <JumpSelect total={inShop.length} groups={[{ label: "In the shop", options: inShop.map(opt) }, { label: "Scheduled", options: booked.map(opt) }]} />
          <form className="flex flex-1 gap-2" role="search">
            <label className="sr-only">Search customers</label>
            <input className="min-h-11 w-full rounded-lg border border-line-strong bg-ground px-3 text-[15px] text-ink placeholder:text-faint focus:border-[#6b6e76] focus:outline-none" type="search" placeholder="Search every customer: name, phone, email, car, VIN or invoice #" name="q" defaultValue={q} />
            <button className="min-h-11 rounded-lg bg-[#26272b] px-4 text-sm font-semibold">Search</button>
          </form>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand/60 bg-[#1f1213] px-4 text-sm font-semibold hover:bg-[#2a1416]" href={noGarage ? "/customers" : "/portal?no_garage=1"}>
            {noGarage ? "Clients with a garage" : <>Clients without garage <span className="rounded-full bg-brand px-2 text-xs text-white">{custs.filter((c) => !c.hasGarage).length}</span></>}
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[["Client portals", custs.filter((c) => c.hasGarage).length, "Customers with a garage login"], ["Active (7d)", custs.filter((c) => (c.lastActiveMinutesAgo ?? 1e9) < 60 * 24 * 7).length, "Visited or messaged"], ["Unread messages", d.threads.filter((t) => t.channel === "garage").reduce((n, t) => n + t.unread, 0), "From garages"]].map(([l, v, s2]) => (
            <div key={String(l)} className="rounded-xl border border-line bg-panel px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-faint">{l}</p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</p>
              <p className="text-sm text-faint">{s2}</p>
            </div>
          ))}
        </div>
        <Panel>
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="font-display text-[17px] font-semibold tracking-wide">Garage login link</h2>
              <p className="text-sm text-faint">Put this on your website (a “My Garage” button) so customers can sign in to their garage.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className="min-h-11 flex-1 rounded-lg border border-line-strong bg-ground px-3 text-sm" aria-label="Garage login link" readOnly value="https://sandbox.example/garage" />
              <CopyButton text="https://sandbox.example/garage" />
            </div>
          </div>
        </Panel>
        {!noGarage && !q && (
          <Panel>
            <div className="mb-2 flex items-baseline justify-between"><h2 className="font-display text-[17px] font-semibold tracking-wide">Recent customer activity</h2><span className="text-sm text-faint">{recent.length} shown</span></div>
            <ul className="divide-y divide-line">
              {recent.map((c) => {
                const j = jobsOf(c.id)[0];
                return (
                  <li key={c.id}>
                    <Link className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-raised sm:px-2" href={j ? `/customers/${c.id}/garage/${j.id}` : `/customers/${c.id}`}>
                      <span><span className="block font-semibold">{c.name}</span><span className="text-sm text-faint">{j ? [j.color, j.car].filter(Boolean).join(" ") : "No car on file"}</span></span>
                      <span className="flex items-center gap-3 text-sm"><Badge tone="info">{c.lastActivity}</Badge><span className="w-36 text-right text-faint">{minutesAgo(c.lastActiveMinutesAgo)}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
        <section className="rounded-xl border border-line bg-panel p-0">
          <h2 className="px-5 pt-5 font-display text-[17px] font-semibold tracking-wide">{noGarage ? "Clients without a garage" : "Garages"} ({garages.length})</h2>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[700px] text-left text-sm">
              <thead className="text-faint"><tr><th className="px-5 py-2 font-medium">Customer</th><th className="px-3 py-2 font-medium">Cars</th><th className="px-3 py-2 font-medium">Login</th><th className="px-3 py-2 font-medium">Last seen</th><th className="px-5 py-2"><span className="sr-only">Open</span></th></tr></thead>
              <tbody>
                {garages.map((c) => {
                  const js = jobsOf(c.id);
                  return (
                    <tr key={c.id} className="border-t border-line">
                      <td className="px-5 py-3"><Link className="font-semibold hover:underline" href={`/customers/${c.id}`}>{c.name}</Link></td>
                      <td className="px-3 py-3 text-ink-2">{js.map((j) => <span key={j.id} className="block">{[j.color, j.car].filter(Boolean).join(" ")}<span className="block text-xs text-faint">{stageLabel(j.stage)}</span></span>)}{js.length === 0 && <span className="text-faint">—</span>}</td>
                      <td className="px-3 py-3"><span className="break-all text-ink-2">{c.hasGarage ? c.email : "No login yet"}</span></td>
                      <td className="px-3 py-3 text-faint">{minutesAgo(c.lastActiveMinutesAgo)}</td>
                      <td className="px-5 py-2 text-right"><Link className="inline-flex min-h-9 items-center rounded-lg border border-line-strong px-3 text-sm font-semibold hover:bg-[#2e2f34]" href={`/customers/${c.id}/garage`}>Open garage</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
