import { PageHeader, Field, inputCls, btnPrimary } from "@/components/ui";
import { sendNote } from "../../../actions";

export const metadata = { title: "Send a note" };

export default async function Note({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <>
      <PageHeader title="Send a note" sub="Something slowing you down, a problem in the shop, or an idea? Send it here and it goes on the agenda for Monday's admin meeting." />
      <form action={sendNote} className="flex max-w-xl flex-col gap-5 p-5 sm:p-8">
        {sent && <p className="rounded-lg bg-ok-bg px-3 py-2 text-sm text-ok">Sent. It&apos;s on Monday&apos;s agenda.</p>}
        <fieldset>
          <legend className="mb-2 text-sm text-muted">What kind of note is it?</legend>
          <div className="flex flex-wrap gap-2">
            {["Problem", "Request", "Idea", "Shout-out"].map((k) => <label key={k} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-4 has-[:checked]:border-brand has-[:checked]:bg-brand/20"><input className="accent-[#b61f24]" type="radio" name="kind" value={k} />{k}</label>)}
          </div>
        </fieldset>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Area"><select className={inputCls} name="area">{["Shop / tools", "Parts", "Scheduling", "Customers", "Safety", "Pay / time clock", "Other"].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="How soon?"><select className={inputCls} name="urgency"><option>This week</option><option>Today, it&apos;s blocking work</option><option>Whenever</option></select></Field>
        </div>
        <Field label="Your note"><textarea className={`${inputCls} py-2`} placeholder="What's going on, and what would fix it?" name="body" required /></Field>
        <label className="flex min-h-11 items-center gap-3"><input className="size-5 accent-[#b61f24]" type="checkbox" name="anon" /><span>Send without my name</span></label>
        <p className="text-sm text-faint">Only the admin meeting team reads these. Once it&apos;s sent, it won&apos;t show anywhere on your screen.</p>
        <div><button className={btnPrimary} type="submit">Send note</button></div>
      </form>
    </>
  );
}
