import { PageHeader } from "@/components/ui";
import { PostedButton } from "@/components/PhotoButtons";
import { db } from "@/lib/db";
import { customerOf, fmtDate } from "@/lib/format";
import type { Job } from "@/lib/types";

export const metadata = { title: "Social posts" };

function Card({ j }: { j: Job }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className="block">
        <div className="aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#2a1416] via-raised to-ground" />
        <div className="px-4 pt-3">
          <span className="block truncate font-semibold">{[j.year, j.car].filter(Boolean).join(" ")}</span>
          <span className="block truncate text-sm text-ink-2">{customerOf(j).name}</span>
          <span className="block text-xs text-faint">Delivered {fmtDate(j.deliveredOn!)} · {j.proPhotos} photos · {j.dynoGraphs} dyno graph{j.dynoGraphs === 1 ? "" : "s"}</span>
          {j.postedOn && <span className="block text-xs text-ok">Posted {fmtDate(j.postedOn)} by {j.postedBy}</span>}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 p-3 pl-4">
        <span className="text-sm text-ink-2 underline">Photos, dyno &amp; invoice</span>
        <PostedButton jobId={j.id} posted={!!j.postedOn} />
      </div>
    </div>
  );
}

export default async function Social({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const s = q.toLowerCase();
  const jobs = db().jobs.filter((j) => j.stage === "delivered" && j.proPhotos > 0 && (!s || [j.car, j.invoice, customerOf(j).name].join(" ").toLowerCase().includes(s)));
  const ready = jobs.filter((j) => !j.postedOn); const posted = jobs.filter((j) => j.postedOn);
  return (
    <>
      <PageHeader title="Social posts" sub="Delivered cars the media team sends over, with the pro photos, dyno graphs and invoice. Hit Posted once it's up." />
      <div className="flex flex-col gap-8 p-5 sm:p-8">
        <form className="flex gap-2"><input className="min-h-11 flex-1 rounded-lg border border-line-strong bg-ground px-3 text-[15px]" placeholder="Search customer, car or invoice #" name="q" defaultValue={q} aria-label="Search" /><button className="min-h-11 rounded-lg bg-[#26272b] px-4 text-sm font-semibold hover:bg-[#2e2f34]">Search</button></form>
        <section className="flex flex-col gap-3"><div><h2 className="font-display text-[17px] font-semibold tracking-wide">Ready to post<span className="ml-2 text-faint">{ready.length}</span></h2><p className="text-sm text-faint">Newest photos first.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{ready.map((j) => <Card key={j.id} j={j} />)}</div></section>
        <section className="flex flex-col gap-3"><div><h2 className="font-display text-[17px] font-semibold tracking-wide">Posted<span className="ml-2 text-faint">{posted.length}</span></h2></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{posted.map((j) => <Card key={j.id} j={j} />)}</div></section>
      </div>
    </>
  );
}
