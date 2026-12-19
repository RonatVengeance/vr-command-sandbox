import { PageHeader, Panel, inputCls, btnPrimary, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { saveEvent, deleteEvent } from "../../actions";
import type { CalendarEvent } from "@/lib/types";

export const metadata = { title: "Calendar" };
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function EventFields({ e }: { e?: CalendarEvent }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm sm:col-span-2">Event<input className={inputCls} placeholder="Camaro Fest" name="title" defaultValue={e?.title} /></label>
      <label className="flex flex-col gap-1 text-sm">Month
        <select className={`${inputCls} pr-8`} name="month" defaultValue={e?.month ?? ""}>
          <option value="">From the start date</option>
          {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">When<input className={inputCls} placeholder="July 9-12" name="when_text" defaultValue={e?.whenText} /></label>
      <label className="flex flex-col gap-1 text-sm sm:col-span-2">Where<input className={inputCls} placeholder="Beech Bend, KY" name="location" defaultValue={e?.location} /></label>
      <label className="flex flex-col gap-1 text-sm">Start date (optional)<input className={inputCls} type="date" name="starts_on" defaultValue={e?.startsOn} /></label>
      <label className="flex flex-col gap-1 text-sm">End date (optional)<input className={inputCls} type="date" name="ends_on" defaultValue={e?.endsOn} /></label>
      <label className="flex min-h-10 items-center gap-3 text-sm sm:col-span-2"><input className="size-5 accent-[#b61f24]" type="checkbox" name="closed" defaultChecked={e?.closed} />Shop closed (shows on the Forecast)</label>
    </div>
  );
}

export default function Calendar() {
  const events = db().events;
  return (
    <>
      <PageHeader title="Calendar" sub="Shows, events and days the shop is closed" />
      <div className="flex max-w-4xl flex-col gap-5 p-5 sm:p-8">
        <Panel title="Add an event">
          <form action={saveEvent.bind(null, null)} className="flex flex-col gap-3">
            <EventFields />
            <div><button className={`${btnPrimary} min-h-10`} type="submit">Add to calendar</button></div>
          </form>
        </Panel>
        {MONTHS.filter((m) => events.some((e) => e.month === m)).map((m) => (
          <Panel key={m} title={m}>
            <ul className="divide-y divide-line">
              {events.filter((e) => e.month === m).map((e) => (
                <li key={e.id} className="py-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold">{e.title}</span>
                    {e.closed && <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold bg-bad-bg text-bad">Shop closed</span>}
                  </div>
                  <p className="text-sm text-ink-2">{[e.whenText, e.location].filter(Boolean).join(" · ")}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm text-muted hover:text-ink">Edit</summary>
                    <form action={saveEvent.bind(null, e.id)} className="mt-3 flex flex-col gap-3">
                      <EventFields e={e} />
                      <div className="flex flex-wrap gap-2">
                        <button className={`${btnPrimary} min-h-10`} type="submit">Save</button>
                        <button className={`${btnSecondary} min-h-10`} formAction={deleteEvent.bind(null, e.id)}>Delete</button>
                      </div>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </>
  );
}
