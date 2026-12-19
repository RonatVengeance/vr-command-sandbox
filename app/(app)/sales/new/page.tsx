import { PageHeader, Field, inputCls, btnPrimary } from "@/components/ui";
import { newLead } from "../../../actions";
export const metadata = { title: "New lead" };
export default function NewLead() {
  return (
    <>
      <PageHeader title="New lead" sub="Adds a card to New leads on the sales board" />
      <form action={newLead} className="flex max-w-xl flex-col gap-4 p-5 sm:p-8">
        <Field label="Name"><input className={inputCls} name="name" required /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone"><input className={inputCls} name="phone" /></Field>
          <Field label="Email"><input className={inputCls} type="email" name="email" /></Field>
        </div>
        <Field label="Car"><input className={inputCls} name="car" placeholder="2024 C8 Z06 · DCT" /></Field>
        <Field label="Source"><select className={inputCls} name="source"><option>Phone</option><option>Website</option><option>Walk-in</option><option>Instagram DM</option><option>Quote log</option></select></Field>
        <div><button className={btnPrimary}>Add lead</button></div>
      </form>
    </>
  );
}
