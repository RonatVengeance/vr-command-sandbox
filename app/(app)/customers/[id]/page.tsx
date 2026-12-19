import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Badge, inputCls, btnPrimary, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { stageLabel, fmtDate } from "@/lib/format";
import { addCustomerNote, removeCustomer } from "../../../actions";

export const metadata = { title: "Customer" };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = db();
  const c = d.customers.find((x) => x.id === id);
  if (!c) notFound();
  const jobs = d.jobs.filter((j) => j.customerId === id);
  return (
    <>
      <PageHeader
        title={c.name}
        sub={`Lead source: ${c.leadSource} · Heard about us: ${c.heardAbout}`}
        actions={<span className="flex flex-wrap items-center gap-2"><Link className={btnPrimary} href="/sales/new">New lead</Link><span className={btnSecondary}>Edit</span></span>}
      />
      <div className="grid gap-5 p-5 sm:p-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Contact">
            <dl className="grid gap-4 text-[15px] sm:grid-cols-3">
              <div><dt className="text-sm text-faint">Mobile</dt><dd><a className="underline-offset-4 hover:underline" href={`tel:${c.phone.replace(/\D/g, "")}`}>{c.phone}</a></dd></div>
              <div><dt className="text-sm text-faint">Email</dt><dd className="break-all">{c.email}</dd></div>
              <div><dt className="text-sm text-faint">Address</dt><dd>{c.address}</dd></div>
              <div><dt className="text-sm text-faint">Garage login</dt><dd>{c.hasGarage ? <Badge tone="ok">Active</Badge> : <Badge>None yet</Badge>}</dd></div>
            </dl>
          </Panel>
          <Panel title="Cars and jobs" right={c.hasGarage ? <Link className="text-sm text-ink-2 underline" href={`/customers/${c.id}/garage`}>Open garage</Link> : undefined}>
            <ul className="divide-y divide-line">
              {jobs.length === 0 && <li className="text-sm text-faint">No jobs yet.</li>}
              {jobs.map((j) => (
                <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <Link className="hover:underline" href={`/jobs/${j.id}`}><span className="font-semibold">#{j.invoice} · {[j.color, j.year, j.car].filter(Boolean).join(" ")}</span><span className="block text-sm text-faint">{j.scope}</span></Link>
                  <Badge>{stageLabel(j.stage)}</Badge>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Invoices and estimates">
            <p className="text-sm text-faint">In the live app these come from QuickBooks. The sandbox has no QuickBooks connection.</p>
          </Panel>
        </div>
        <Panel title="Internal notes" className="h-fit">
          <p className="-mt-2 mb-3 text-xs text-faint">Staff only. Never shown to the customer.</p>
          <form action={addCustomerNote.bind(null, c.id)} className="mb-4 flex flex-col gap-2">
            <label className="sr-only">Add a note</label>
            <textarea className={`${inputCls} min-h-24 py-2`} placeholder="Add a note" name="body" />
            <button className={`${btnSecondary} self-start`} type="submit">Save note</button>
          </form>
          <ul className="flex flex-col gap-3">
            {c.notes.length === 0 && <li className="text-sm text-faint">No notes yet.</li>}
            {c.notes.map((n) => <li key={n.id} className="text-sm"><p className="whitespace-pre-wrap text-ink-2">{n.body}</p><p className="text-xs text-faint">{n.author} · {fmtDate(n.at)}</p></li>)}
          </ul>
        </Panel>
      </div>
      <div className="px-5 pb-8 sm:px-8">
        <Panel title="Delete customer" className="border-bad/30">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-ink-2">{c.name} will be removed from your lists and search and their garage login turned off. Past jobs stay on record. Nothing is deleted in QuickBooks.</p>
            <form action={removeCustomer.bind(null, c.id)}><button className="min-h-11 rounded-lg border border-bad/60 px-4 text-sm font-semibold text-bad hover:bg-bad-bg">Remove customer</button></form>
          </div>
        </Panel>
      </div>
    </>
  );
}
