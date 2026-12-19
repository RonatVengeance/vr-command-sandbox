import Link from "next/link";
import { notFound } from "next/navigation";
import { GarageFrame } from "@/components/GarageFrame";
import { db } from "@/lib/db";
import type { Stage } from "@/lib/types";

export const metadata = { title: "Customer garage" };

const STEPS = ["Deposit in", "Scheduled", "Checked in", "In the build", "Tuning", "Ready", "Delivered"];
const stepOf = (s: Stage) => ({ scheduled: 0, booked: 1, checked_in: 2, awaiting_lift: 2, on_lift: 3, ready_for_tuning: 4, ready_for_delivery: 5, storage: 5, delivered: 6, cancelled: 0 })[s];
const LINES = ["Your deposit is in. We'll pick a build date with you soon.", "Your build date is set.", "Your car is checked in.", "Your car is in the build.", "The build is done and your car is being tuned.", "Your car is ready.", "Delivered. Enjoy it!"];
const TABS = ["Overview", "Updates", "Photos", "Dyno", "Documents", "Invoices", "Messages"];

export default async function GarageCar({ params, searchParams }: { params: Promise<{ id: string; jobId: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id, jobId } = await params;
  const { tab = "Overview" } = await searchParams;
  const d = db();
  const c = d.customers.find((x) => x.id === id);
  const j = d.jobs.find((x) => x.id === jobId);
  if (!c || !j) notFound();
  const step = stepOf(j.stage);
  const thread = d.threads.find((t) => t.customerId === c.id && t.channel === "garage");
  return (
    <GarageFrame customerId={c.id} name={c.name}>
      <div className="flex flex-wrap items-center justify-between gap-3"><Link className="text-sm text-ink-2 hover:text-ink" href={`/customers/${c.id}/garage`}>← Garage</Link></div>
      <section className="relative overflow-hidden rounded-3xl border border-line">
        <div className="relative aspect-[4/3] max-h-[420px] w-full bg-raised sm:aspect-[21/8]">
          <div className="h-full w-full bg-gradient-to-br from-[#3a1517] via-raised to-ground" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-2">{j.color} · Build #{j.invoice}</p>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">{[j.year, j.car].filter(Boolean).join(" ")}</h1>
            <p className="mt-1 max-w-2xl text-ink-2">{j.scope}</p>
          </div>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-panel px-4 py-3"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-faint">Stage</p><p className="mt-1 font-display text-2xl font-bold">{STEPS[step]}</p></div>
        <div className="rounded-2xl border border-line bg-panel px-4 py-3"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-faint">Photos</p><p className="mt-1 font-display text-2xl font-bold tabular-nums">{j.progressPhotos + j.proPhotos}</p></div>
      </div>
      <nav className="-mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" aria-label="Sections">
        <div className="flex min-w-max gap-1">
          {TABS.map((t) => (
            <Link key={t} href={`?tab=${t}`} className={`relative min-h-11 px-4 py-3 text-sm font-semibold ${t === tab ? "text-ink after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-brand" : "text-faint hover:text-ink-2"}`}>{t}</Link>
          ))}
        </div>
      </nav>
      {tab === "Overview" ? (
        <div className="flex flex-col gap-4">
          <section className="rounded-2xl border border-line bg-panel p-5" aria-label="Build progress">
            <p className="text-sm text-ink-2">{LINES[step]}</p>
            <ol className="mt-4 grid grid-cols-7 gap-1">
              {STEPS.map((s, i) => (
                <li key={s} className="flex flex-col items-center gap-2 text-center">
                  <span className={`h-2 w-full rounded-full ${i <= step ? "bg-brand" : "bg-raised"}`} />
                  <span className={`text-[11px] leading-tight sm:text-xs ${i <= step ? "text-ink-2" : "text-faint"}`}>{s}</span>
                </li>
              ))}
            </ol>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="?tab=Photos" className="flex items-center justify-between rounded-2xl border border-line bg-panel p-5 hover:border-line-strong"><span><span className="block font-display text-lg font-semibold">Photos</span><span className="text-sm text-ink-2">{j.progressPhotos + j.proPhotos} photos of your car</span></span><span className="text-2xl text-faint">›</span></Link>
            <Link href="?tab=Messages" className={`flex items-center justify-between rounded-2xl border p-5 hover:border-line-strong ${thread?.unread ? "border-brand/50 bg-[#1f1213]" : "border-line bg-panel"}`}><span><span className="block font-display text-lg font-semibold">Messages</span><span className="text-sm text-ink-2">{thread?.unread ? `${thread.unread} new` : "Message the shop"}</span></span><span className="text-2xl text-faint">›</span></Link>
          </div>
        </div>
      ) : tab === "Messages" && thread ? (
        <section className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-5">
          {thread.messages.map((m) => <p key={m.id} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.fromShop ? "self-end bg-brand text-white" : "self-start bg-raised"}`}>{m.body}</p>)}
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-sm text-faint">
          {tab} isn&apos;t filled in yet in the sandbox. The live app shows {tab.toLowerCase()} from the shop here.
        </section>
      )}
    </GarageFrame>
  );
}
