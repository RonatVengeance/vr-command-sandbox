import { PageHeader, Panel, Badge, btnSecondary } from "@/components/ui";
import { db } from "@/lib/db";
import { fmtDate, money } from "@/lib/format";
import { syncQuickBooks } from "../../../actions";

export const metadata = { title: "QuickBooks" };

export default function QuickBooks() {
  const qb = db().quickbooks;
  return (
    <>
      <PageHeader title="QuickBooks" sub="Read-only connection to your QuickBooks company" />
      <div className="flex max-w-3xl flex-col gap-5 p-5 sm:p-8">
        <Panel title="Connection">
          <p className="flex flex-wrap items-center gap-2"><Badge tone="warn">Sandbox: not connected to any QuickBooks company</Badge></p>
          <p className="mt-3 text-sm text-ink-2">The live app syncs customers, estimates, invoices and payments from QuickBooks. This copy uses made-up numbers instead ({qb.unpaidCount} unpaid invoices, {money(qb.openBalance)} open). To test real syncing, connect an Intuit developer sandbox company here later, never the production company.</p>
          <p className="mt-2 text-sm text-faint">Last “sync”: {fmtDate(qb.lastSync, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
          <form action={syncQuickBooks} className="mt-4"><button className={btnSecondary}>Sync now (fake)</button></form>
        </Panel>
        <Panel title="Labor lines"><p className="text-sm text-faint">In the live app you tick which invoice lines count as labor. Not copied in the sandbox.</p></Panel>
      </div>
    </>
  );
}
