import Link from "next/link";
import { notFound } from "next/navigation";
import { GarageFrame } from "@/components/GarageFrame";
import { db } from "@/lib/db";
import { stageLabel } from "@/lib/format";

export const metadata = { title: "Customer garage" };

export default async function Garage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = db();
  const c = d.customers.find((x) => x.id === id);
  if (!c) notFound();
  const jobs = d.jobs.filter((j) => j.customerId === id && j.stage !== "cancelled");
  return (
    <GarageFrame customerId={c.id} name={c.name}>
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand">Vengeance Racing</p>
        <h1 className="font-display text-3xl font-bold tracking-wide sm:text-4xl">{c.name.split(" ")[0]}&apos;s garage</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {jobs.length === 0 && <p className="text-faint">No cars in this garage yet.</p>}
        {jobs.map((j) => (
          <Link key={j.id} href={`/customers/${c.id}/garage/${j.id}`} className="group overflow-hidden rounded-3xl border border-line bg-panel hover:border-line-strong">
            <div className="aspect-[21/9] w-full bg-gradient-to-br from-[#2a1416] via-raised to-ground" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-2">{j.color} · Build #{j.invoice}</p>
              <p className="font-display text-2xl font-bold">{[j.year, j.car].filter(Boolean).join(" ")}</p>
              <p className="text-sm text-faint">{stageLabel(j.stage)}</p>
            </div>
          </Link>
        ))}
      </div>
    </GarageFrame>
  );
}
