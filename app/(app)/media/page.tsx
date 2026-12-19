import { PageHeader } from "@/components/ui";
import { AddPhotos, DidntShoot } from "@/components/PhotoButtons";
import { db } from "@/lib/db";
import { customerOf, fmtDate, IN_SHOP } from "@/lib/format";
import type { Job } from "@/lib/types";

export const metadata = { title: "Pro photos" };

function Card({ j, waiting }: { j: Job; waiting?: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-panel p-2 pl-4 hover:bg-raised">
      <span className="flex min-w-0 flex-1 flex-col py-2">
        <span className="block truncate font-semibold">{[j.color, j.car].filter(Boolean).join(" ")}</span>
        <span className="block truncate text-sm text-ink-2">{customerOf(j).name} · #{j.invoice}</span>
        <span className="block text-xs text-faint">{waiting ? `Delivered ${fmtDate(j.deliveredOn!, { month: "short", day: "numeric" })}` : j.proPhotos ? `${j.proPhotos} photos` : "No photos yet"}</span>
      </span>
      <span className="flex flex-col gap-1">
        <AddPhotos jobId={j.id} kind="pro" label="Add" className="min-h-10 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50" />
        {waiting && <DidntShoot jobId={j.id} />}
      </span>
    </div>
  );
}

export default async function Media({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const s = q.toLowerCase();
  const jobs = db().jobs.filter((j) => !s || [j.car, j.invoice, customerOf(j).name].join(" ").toLowerCase().includes(s));
  const waiting = jobs.filter((j) => j.stage === "delivered" && j.proPhotos === 0 && !j.didntShoot);
  const inShop = jobs.filter((j) => IN_SHOP.includes(j.stage));
  return (
    <>
      <PageHeader title="Pro photos" sub="Add edited photos to each car. Customers see them in their garage." />
      <div className="flex flex-col gap-8 p-5 sm:p-8">
        <form className="flex gap-2"><input className="min-h-11 flex-1 rounded-lg border border-line-strong bg-ground px-3 text-[15px]" placeholder="Search customer, car or invoice #" name="q" defaultValue={q} aria-label="Search" /><button className="min-h-11 rounded-lg bg-[#26272b] px-4 text-sm font-semibold hover:bg-[#2e2f34]">Search</button></form>
        <section className="flex flex-col gap-3">
          <div><h2 className="font-display text-[17px] font-semibold tracking-wide">Delivered: waiting on photos<span className="ml-2 text-faint">{waiting.length}</span></h2><p className="text-sm text-faint">Add your photos, or mark that you didn&apos;t shoot the car.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{waiting.map((j) => <Card key={j.id} j={j} waiting />)}</div>
        </section>
        <section className="flex flex-col gap-3">
          <div><h2 className="font-display text-[17px] font-semibold tracking-wide">In the shop now<span className="ml-2 text-faint">{inShop.length}</span></h2><p className="text-sm text-faint">Cars here right now, if you want to shoot them.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{inShop.map((j) => <Card key={j.id} j={j} />)}</div>
        </section>
      </div>
    </>
  );
}
