import { PageHeader, Panel, Badge, Field, inputCls, btnPrimary, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { ROLES, roleLabel } from "@/lib/format";
import { addStaff, saveStaff } from "../../../actions";

export const metadata = { title: "Staff" };

export default function Staff() {
  const d = db();
  const q = d.staff.reduce((n, s) => n + s.askVrQuestions, 0); const se = d.staff.reduce((n, s) => n + s.askVrSearches, 0);
  return (
    <>
      <PageHeader title="Staff" sub="Who can sign in, and what they can see" />
      <div className="flex max-w-5xl flex-col gap-5 p-5 sm:p-8">
        <Panel title="Add someone">
          <p className="mb-4 text-sm text-ink-2">They get an email with a link to set their own password. You never see or handle it. (Sandbox: no email is sent. They can sign in with any password.)</p>
          <form action={addStaff} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><input className={inputCls} name="full_name" required /></Field>
              <Field label="Work email"><input className={inputCls} type="email" name="email" required /></Field>
              <Field label="Role"><select className={inputCls} name="role" defaultValue="technician">{ROLES.filter((r) => r.key !== "customer").map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select></Field>
              <Field label="Name on the board (techs)"><input className={inputCls} name="board" /></Field>
            </div>
            <div><button className={btnPrimary} type="submit">Add and email invite</button></div>
          </form>
        </Panel>
        <Panel title="Ask VR usage this month">
          <p className="mb-3 text-sm text-ink-2">{q} questions · {se} web searches · sample numbers. Chats are private: you see counts, not what people asked.</p>
          <ul className="divide-y divide-line text-sm">{d.staff.filter((s) => s.askVrQuestions).sort((a, b) => b.askVrQuestions - a.askVrQuestions).map((s) => <li key={s.id} className="flex justify-between gap-3 py-2"><span>{s.name}</span><span className="tabular-nums text-ink-2">{s.askVrQuestions} questions · {s.askVrSearches} searches</span></li>)}</ul>
        </Panel>
        <section className="rounded-xl border border-line bg-panel p-0">
          <h2 className="px-5 pt-5 font-display text-[17px] font-semibold tracking-wide">Team ({d.staff.length})</h2>
          <ul className="divide-y divide-line">
            {d.staff.map((s) => (
              <li key={s.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="font-semibold">{s.name}</p><p className="break-all text-sm text-faint">{s.email}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5"><Badge tone="info">{roleLabel(s.role)}</Badge>{s.board && <Badge>Board: {s.board}</Badge>}{!s.active && <Badge tone="bad">No access</Badge>}</div>
                </div>
                <form action={saveStaff.bind(null, s.id)} className="flex flex-wrap items-end gap-2">
                  <label className="flex flex-col gap-1 text-xs text-faint">Email<input className="min-h-9 w-56 rounded-md border border-line-strong bg-ground px-2 text-sm text-ink" type="email" name="email" defaultValue={s.email} /></label>
                  <label className="flex flex-col gap-1 text-xs text-faint">Role<select className="min-h-9 rounded-md border border-line-strong bg-ground px-2 text-sm text-ink" name="role" defaultValue={s.role}>{ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select></label>
                  <label className="flex min-h-9 items-center gap-2 text-sm"><input className="h-4 w-4 accent-[#b61f24]" type="checkbox" name="active" defaultChecked={s.active} />Has access</label>
                  <button className={`${btnSecondary} min-h-9`} type="submit">Save</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
