import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Badge, inputCls, btnSecondary } from "@/components/ui";
import { TechStage } from "@/components/TechStage";
import { db } from "@/lib/db";
import { customerOf, stageLabel } from "@/lib/format";
import { requestPart, addJobNote } from "../../../../actions";

export const metadata = { title: "Job" };

export default async function TechJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = db();
  const j = d.jobs.find((x) => x.id === id);
  if (!j) notFound();
  const reqs = d.partsRequests.filter((p) => p.jobId === j.id);
  return (
    <>
      <PageHeader
        title={[j.year, j.car].filter(Boolean).join(" ")}
        sub={<span className="flex flex-wrap items-center gap-2"><span className="tabular-nums">#{j.invoice}</span><span>· {customerOf(j).name}</span><Badge>{stageLabel(j.stage)}</Badge></span>}
        actions={<><a className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-line-strong px-4 text-sm font-semibold hover:bg-raised" href="https://my.alldata.com" target="_blank" rel="noreferrer">ALLDATA<span>↗</span></a><Link className="self-center text-sm text-ink-2 underline" href="/tech">All my jobs</Link></>}
      />
      <div className="flex max-w-4xl flex-col gap-5 p-4 sm:p-8">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel px-5 py-4">
          <span><span className="block font-display text-[17px] font-semibold tracking-wide">Build process form</span><span className="text-sm text-faint">{j.formSigned} of 13 signed</span></span><span className="text-2xl text-faint">›</span>
        </div>
        <Panel title="Where it's at"><TechStage id={j.id} stage={j.stage} /></Panel>
        <Panel title="Scope"><p className="text-ink-2">{j.scope}</p></Panel>
        <Panel title="Parts requests">
          <ul className="mb-4 flex flex-col gap-2 text-sm">
            {reqs.length === 0 && <li className="text-faint">No parts requested for this car.</li>}
            {reqs.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-2"><span className="font-semibold">{r.part}</span><Badge tone={r.status === "arrived" ? "ok" : "warn"}>{r.status}</Badge>{r.purchasingNote && <span className="text-faint">{r.purchasingNote}</span>}</li>)}
          </ul>
          <form action={requestPart} className="grid gap-2 sm:grid-cols-[1fr_10rem]">
            <input type="hidden" name="job" value={j.id} />
            <input className={inputCls} name="part" placeholder="Part needed" required />
            <input className={inputCls} name="pn" placeholder="Part #" />
            <input className={`${inputCls} sm:col-span-2`} name="reason" placeholder="Why is it needed?" />
            <div><button className={btnSecondary}>Request part</button></div>
          </form>
        </Panel>
        <Panel title="Notes">
          <form action={addJobNote.bind(null, j.id)} className="flex flex-col gap-2">
            <textarea className={`${inputCls} min-h-20 py-2`} name="body" placeholder="Add a note" />
            <button className={`${btnSecondary} self-start`}>Save note</button>
          </form>
          <ul className="mt-3 flex flex-col gap-2 text-sm">{j.notes.map((n) => <li key={n.id}><p className="text-ink-2">{n.body}</p><p className="text-xs text-faint">{n.author}</p></li>)}</ul>
        </Panel>
      </div>
    </>
  );
}
