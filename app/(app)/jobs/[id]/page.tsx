import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Badge, Field, inputCls, btnPrimary, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { STAGES, stageLabel, customerOf, fmtDate } from "@/lib/format";
import { saveJob, addJobNote } from "../../../actions";

export const metadata = { title: "Job" };

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = db();
  const j = d.jobs.find((x) => x.id === id);
  if (!j) notFound();
  const c = customerOf(j);
  const techs = d.staff.filter((s) => s.board);
  const left = j.billedHours !== null ? Math.round((j.billedHours - j.clockedHours) * 10) / 10 : null;
  return (
    <>
      <PageHeader
        title={`#${j.invoice} · ${[j.color, j.car].filter(Boolean).join(" ")}`}
        sub={<span className="flex flex-wrap items-center gap-2"><Link className="underline-offset-4 hover:underline" href={`/customers/${c.id}`}>{c.name}</Link><Badge>{stageLabel(j.stage)}</Badge><Badge tone="info">{j.division === "race" ? "Race" : "Performance"}</Badge></span>}
      />
      <div className="grid gap-5 p-5 sm:p-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Job">
            <form action={saveJob.bind(null, j.id)} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Stage">
                  <select className={`${inputCls} pr-8`} name="stage" defaultValue={j.stage}>
                    {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                    <option value="cancelled">Cancelled</option>
                  </select>
                </Field>
                <Field label="Technician">
                  <select className={`${inputCls} pr-8`} name="tech" defaultValue={j.tech ?? ""}>
                    <option value="">Not assigned</option>
                    {techs.map((t) => <option key={t.id} value={t.board}>{t.board}</option>)}
                  </select>
                </Field>
                <div className="sm:col-span-2"><Field label="Scope of work"><input className={inputCls} name="scope" defaultValue={j.scope} /></Field></div>
                <Field label="Status note" hint="Shows on the board card, e.g. Waiting on Huron">
                  <input className={inputCls} name="status_note" defaultValue={j.statusNote} list="status-notes" />
                </Field>
                <datalist id="status-notes"><option value="Payment from customer" /><option value="Waiting on parts" /><option value="Waiting on customer" /><option value="Waiting on tuner" /></datalist>
                <Field label="Location" hint="Lift, bay, or spot at the warehouse"><input className={inputCls} name="location" defaultValue={j.location} /></Field>
                <Field label="Build date"><input className={inputCls} type="date" name="build_date" defaultValue={j.buildDate} /></Field>
                <Field label="Hours billed"><input className={inputCls} type="number" step="0.1" name="billed_hours" defaultValue={j.billedHours ?? ""} /></Field>
                <label className="flex min-h-11 items-center gap-2 self-end"><input className="h-4 w-4 accent-[#b61f24]" type="checkbox" name="needs_info" defaultChecked={j.needsInfo} />Needs info (missing invoice # or vehicle)</label>
              </div>
              <div><button className={btnPrimary} type="submit">Save job</button></div>
            </form>
          </Panel>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel px-5 py-4">
            <span><span className="block font-display text-[17px] font-semibold tracking-wide">Build process form</span><span className="text-sm text-faint">{j.formSigned} of 13 signed</span></span>
            <span className="text-2xl text-faint">›</span>
          </div>
          <Panel title="Labor">
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-raised py-3"><dt className="text-xs text-faint">Billed</dt><dd className="font-display text-2xl font-bold tabular-nums">{j.billedHours ?? "—"}{j.billedHours !== null && "h"}</dd></div>
              <div className={`rounded-lg py-3 ${left !== null && left < 0 ? "bg-bad-bg" : "bg-raised"}`}><dt className="text-xs text-faint">Left</dt><dd className="font-display text-2xl font-bold tabular-nums">{left ?? "—"}{left !== null && "h"}</dd></div>
              <div className="rounded-lg bg-raised py-3"><dt className="text-xs text-faint">Clocked</dt><dd className="font-display text-2xl font-bold tabular-nums">{j.clockedHours}h</dd></div>
            </dl>
            {j.billedHours === null && <p className="mt-3 rounded-lg border border-dashed border-line-strong p-3 text-sm text-ink-2">No labor found on invoice #{j.invoice}. Type the hours in Hours billed above.</p>}
            {j.clockedHours === 0 && <p className="mt-3 text-sm text-faint">No one has clocked in on this job yet.</p>}
          </Panel>
          <Panel title="Photos">
            <p className="text-sm text-ink-2">{j.progressPhotos} progress photos · {j.proPhotos} pro photos · {j.dynoGraphs} dyno graphs</p>
            <p className="mt-2 text-sm"><Link className="underline" href={`/customers/${c.id}/garage/${j.id}`}>See the customer's garage view</Link></p>
          </Panel>
        </div>
        <Panel title="Internal notes" className="h-fit">
          <form action={addJobNote.bind(null, j.id)} className="mb-4 flex flex-col gap-2">
            <label className="sr-only">Add a note</label>
            <textarea className={`${inputCls} min-h-24 py-2`} placeholder="Add a note" name="body" />
            <button className={`${btnSecondary} self-start`} type="submit">Save note</button>
          </form>
          <ul className="flex flex-col gap-3">
            {j.notes.length === 0 && <li className="text-sm text-faint">No notes yet.</li>}
            {j.notes.map((n) => <li key={n.id} className="text-sm"><p className="whitespace-pre-wrap text-ink-2">{n.body}</p><p className="text-xs text-faint">{n.author} · {fmtDate(n.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p></li>)}
          </ul>
        </Panel>
      </div>
    </>
  );
}
