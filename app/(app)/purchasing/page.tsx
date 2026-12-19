import Link from "next/link";
import { PageHeader, Panel, Badge, Pills, inputCls, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { customerOf, fmtDate } from "@/lib/format";
import { savePartsRequest } from "../../actions";

export const metadata = { title: "Purchasing" };
const STATUS = [["requested", "Requested"], ["ordered", "Ordered"], ["backordered", "Backordered"], ["arrived", "Arrived"], ["cancelled", "Cancelled"]];

export default async function Purchasing({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view = "open" } = await searchParams;
  const d = db();
  const reqs = d.partsRequests.filter((r) => view === "all" || (view === "arrived" ? r.status === "arrived" : !["arrived", "cancelled"].includes(r.status)));
  const jobs = [...new Set(reqs.map((r) => r.jobId))].map((id) => d.jobs.find((j) => j.id === id)!);
  const fresh = d.partsRequests.filter((r) => r.status === "requested").length;
  return (
    <>
      <PageHeader title="Purchasing" sub={`${fresh} new request${fresh === 1 ? "" : "s"}`} />
      <Pills label="View" className="border-b border-line px-5 py-3 sm:px-8" items={[{ href: "/purchasing?view=open", label: "Open", active: view === "open" }, { href: "/purchasing?view=arrived", label: "Arrived (30 days)", active: view === "arrived" }, { href: "/purchasing?view=all", label: "All", active: view === "all" }]} />
      <div className="flex max-w-6xl flex-col gap-4 p-5 sm:p-8">
        {jobs.length === 0 && <p className="text-sm text-faint">No requests.</p>}
        {jobs.map((j) => (
          <Panel key={j.id} title={<Link className="hover:underline" href={`/jobs/${j.id}`}>#{j.invoice} · {[j.year, j.car].filter(Boolean).join(" ")}<span className="font-sans text-sm font-normal text-faint"> · {customerOf(j).name}</span></Link>}>
            <ul className="flex flex-col divide-y divide-line">
              {reqs.filter((r) => r.jobId === j.id).map((r) => (
                <li key={r.id} className="flex flex-col gap-2 py-3 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold">{r.part}</span><span className="text-sm text-ink-2">{r.partNumber}</span>
                    <Badge tone={r.status === "arrived" ? "ok" : r.status === "cancelled" ? "neutral" : "warn"}>{STATUS.find((s) => s[0] === r.status)![1]}</Badge>
                    <span className="text-xs text-faint">{r.requestedBy} · {fmtDate(r.requestedOn)}</span>
                  </div>
                  {r.reason && <p className="text-sm text-ink-2">{r.reason}</p>}
                  <form action={savePartsRequest.bind(null, r.id)} className="flex flex-wrap items-end gap-2">
                    <label className="flex flex-col gap-1 text-xs text-faint">Status<select className={`${inputCls} min-h-9 w-36 pr-8 text-sm`} name="status" defaultValue={r.status}>{STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
                    <label className="flex flex-col gap-1 text-xs text-faint">Vendor<input className={`${inputCls} min-h-9 w-36 text-sm`} name="vendor" defaultValue={r.vendor} /></label>
                    <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-faint">Note to tech<input className={`${inputCls} min-h-9 text-sm`} name="purchasing_note" defaultValue={r.purchasingNote} /></label>
                    <button className={`${btnSecondary} min-h-9`} type="submit">Save</button>
                  </form>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </>
  );
}
