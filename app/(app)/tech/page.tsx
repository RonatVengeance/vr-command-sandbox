import Link from "next/link";
import { PageHeader, Badge, tagTone, Pills } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerOf, stageLabel, fmtDate, mondayOf, IN_SHOP } from "@/lib/format";

export const metadata = { title: "My jobs" };

export default async function Tech({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const u = await currentUser();
  const d = db();
  const techs = d.staff.filter((s) => s.board);
  const isTech = !!u.board;
  const { t = isTech ? u.board! : techs[0].board! } = await searchParams;
  const mine = d.jobs.filter((j) => j.tech === t);
  const inShop = mine.filter((j) => IN_SHOP.includes(j.stage));
  const coming = mine.filter((j) => j.stage === "booked").sort((a, b) => (a.buildDate ?? "").localeCompare(b.buildDate ?? ""));
  const wk = mondayOf(new Date()); const next = new Date(wk); next.setDate(next.getDate() + 7); const after = new Date(next); after.setDate(after.getDate() + 7);
  const inWeek = (a: Date, b: Date) => mine.filter((j) => j.buildDate && new Date(j.buildDate + "T12:00") >= a && new Date(j.buildDate + "T12:00") < b);
  const dayStr = (j: (typeof mine)[number]) => (j.forecastDays?.length ? j.forecastDays.map((x) => ({ M: "Mon", T: "Tue", W: "Wed", R: "Thu", F: "Fri" })[x]).join(", ") + ": " : "");
  return (
    <>
      <PageHeader title={`${t}'s jobs`} sub={`${inShop.length} in the shop · ${coming.length} coming up`} />
      {!isTech && <Pills label="Tech" className="border-b border-line px-5 py-3 sm:px-8" items={techs.map((x) => ({ href: `/tech?t=${x.board}`, label: x.board, active: x.board === t }))} />}
      <div className="flex max-w-4xl flex-col gap-6 p-5 sm:p-8">
        <section>
          <h2 className="mb-2 font-display text-[15px] font-semibold uppercase tracking-wider text-muted">Forecast</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[["This week", wk, inWeek(wk, next)], ["Next week", next, inWeek(next, after)]].map(([label, date, js]) => (
              <div key={String(label)} className="rounded-xl border border-line bg-panel p-4">
                <p className="text-sm text-faint">{String(label)} · {fmtDate(date as Date)}</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {(js as typeof mine).length === 0 && <li className="text-[15px] text-faint">Nothing scheduled</li>}
                  {(js as typeof mine).map((j) => <li key={j.id} className="text-[15px]"><Link className="hover:underline" href={`/tech/jobs/${j.id}`}><span className="font-semibold">{dayStr(j)}</span>{customerOf(j).name} - {j.car} #{j.invoice}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-[15px] font-semibold uppercase tracking-wider text-muted">In the shop</h2>
          {inShop.length === 0 && <p className="text-sm text-faint">Nothing in the shop right now.</p>}
          {inShop.map((j) => (
            <Link key={j.id} className="flex flex-col gap-1.5 rounded-xl border border-line bg-panel p-4 hover:bg-raised" href={`/tech/jobs/${j.id}`}>
              <span className="flex justify-between text-sm text-faint"><span className="tabular-nums">#{j.invoice}</span><Badge>{stageLabel(j.stage)}</Badge></span>
              <span className="text-lg font-semibold leading-snug">{[j.color, j.car].filter(Boolean).join(" ")}</span>
              <span className="text-ink-2">{customerOf(j).name} · {j.scope}</span>
              <span className="flex flex-wrap gap-1.5">{j.tags.map((x) => <Badge key={x} tone={tagTone(x)}>{x}</Badge>)}</span>
            </Link>
          ))}
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-[15px] font-semibold uppercase tracking-wider text-muted">Coming up</h2>
          {coming.map((j) => (
            <Link key={j.id} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-line px-4 py-3 hover:bg-raised" href={`/tech/jobs/${j.id}`}>
              <span><span className="font-semibold">{[j.color, j.car].filter(Boolean).join(" ")}</span><span className="text-ink-2"> · {customerOf(j).name}</span></span>
              <span className="text-sm text-faint">Build {fmtDate(j.buildDate!)}</span>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
