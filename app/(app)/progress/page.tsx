import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { AddPhotos } from "@/components/PhotoButtons";
import { db } from "@/lib/db";
import { customerOf, stageLabel } from "@/lib/format";

export const metadata = { title: "Progress photos" };

export default function Progress() {
  const jobs = db().jobs.filter((j) => j.division === "performance" && ["checked_in", "awaiting_lift", "on_lift"].includes(j.stage));
  return (
    <>
      <PageHeader title="Progress photos" sub={`${jobs.length} cars in the build (checked in until Ready for tuning, race shop not included). Tap a car to add photos; customers see them in their garage.`} />
      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-8 xl:grid-cols-3">
        {jobs.map((j) => (
          <div key={j.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold">{[j.year, j.car].filter(Boolean).join(" ")}</p>
              <p className="truncate text-sm text-ink-2">{customerOf(j).name} · #{j.invoice} · {stageLabel(j.stage)}</p>
              <p className={`text-xs ${j.progressPhotos ? "text-ok" : "text-[#f5b942]"}`}>{j.progressPhotos ? `${j.progressPhotos} progress photos` : "No progress photos yet · 0 progress photos"}</p>
            </div>
            <div className="flex min-w-0 items-center gap-3">
              <AddPhotos jobId={j.id} kind="progress" label="Add progress photos" className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center rounded-xl bg-brand px-4 font-display font-semibold tracking-wide text-white hover:bg-brand-hover disabled:opacity-60" />
              <Link className="shrink-0 text-sm text-muted underline-offset-4 hover:underline" href={`/jobs/${j.id}`}>Build</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
