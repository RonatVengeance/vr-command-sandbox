import Link from "next/link";
import { PageHeader, Badge, btnPrimary } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { toggleTask, deleteTask, addTask } from "../../actions";

export const metadata = { title: "Tasks" };
const inp = "min-h-10 rounded-lg border border-line-strong bg-ground px-3 text-sm text-ink placeholder:text-faint focus:border-[#6b6e76] focus:outline-none";

export default async function Tasks({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "open" } = await searchParams;
  const u = await currentUser();
  const d = db();
  const me = u.name.split(" ")[0];
  const filters: [string, string, (t: (typeof d.tasks)[number]) => boolean][] = [
    ["mine", "Mine", (t) => !t.done && t.owners.includes(me)], ["open", "Open", (t) => !t.done], ["done", "Done", (t) => t.done], ["all", "All", () => true],
  ];
  const list = d.tasks.filter(filters.find((x) => x[0] === f)![2]);
  const today = new Date().toISOString().slice(0, 10);
  const owners = ["Ron", ...d.staff.slice(1).map((s) => s.name.split(" ")[0])];
  return (
    <>
      <PageHeader title="Tasks" sub="From the Monday admin meeting. Anyone can check a task off; it records who did it." />
      <div className="flex max-w-3xl flex-col gap-4 p-5 sm:p-8">
        <div className="flex flex-wrap gap-2">
          {filters.map(([k, l, fn]) => <Link key={k} href={`/tasks?f=${k}`} className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm ${k === f ? "border-brand bg-brand/20" : "border-line-strong text-muted hover:text-ink"}`}>{l}{k === "mine" || k === "open" ? ` (${d.tasks.filter(fn).length})` : ""}</Link>)}
        </div>
        <ul className="flex flex-col rounded-xl border border-line bg-panel px-4">
          {list.length === 0 && <li className="py-3 text-sm text-faint">Nothing here.</li>}
          {list.map((t) => {
            const past = !t.done && t.due && t.due < today;
            return (
              <li key={t.id} className="flex items-start gap-3 border-t border-line py-3 first:border-t-0">
                <form action={toggleTask.bind(null, t.id, !t.done)}>
                  <button className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border-2 ${t.done ? "border-ok bg-ok-bg text-ok" : "border-line-strong hover:border-ink"}`} type="submit" aria-label={`${t.done ? "Mark not done" : "Mark done"}: ${t.title}`}>{t.done ? "✓" : ""}</button>
                </form>
                <div className="min-w-0 flex-1">
                  <p className={t.done ? "text-faint line-through" : ""}>{t.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
                    <span>{t.owners.join(", ") || "No owner"}</span>
                    {t.due && <span className={past ? "font-semibold text-bad" : ""}>Due {fmtDate(t.due, { month: "short", day: "numeric" })}</span>}
                    <span>From {t.from}</span>
                    {past && <Badge tone="bad">Past due</Badge>}
                    {t.done && t.doneBy && <span className="text-ok">Done by {t.doneBy}</span>}
                  </div>
                </div>
                <form action={deleteTask.bind(null, t.id)}><button className="text-xs text-faint hover:text-bad" type="submit" aria-label={`Delete task: ${t.title}`}>Delete</button></form>
              </li>
            );
          })}
        </ul>
        <form action={addTask} className="mt-3 flex flex-col gap-2 rounded-lg border border-line p-3">
          <div className="flex flex-wrap gap-2">
            <input className={`${inp} min-w-0 flex-[1_1_240px]`} placeholder="New task" name="t" aria-label="Task" />
            <input className={`${inp} w-40`} type="date" name="due" aria-label="Due date" />
          </div>
          <fieldset className="flex flex-wrap gap-1.5">
            <legend className="mb-1 text-xs text-faint">Owners</legend>
            {owners.map((o) => <label key={o} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs has-[:checked]:border-brand has-[:checked]:bg-brand/20"><input className="sr-only" type="checkbox" name="o" value={o} />{o}</label>)}
          </fieldset>
          <div><button className={`${btnPrimary} min-h-10`} type="submit">Add task</button></div>
        </form>
      </div>
    </>
  );
}
