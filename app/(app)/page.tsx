import { PageHeader, Panel, Stat, Badge } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { resetSandbox } from "../actions";
import { WhoWeAre } from "@/components/WhoWeAre";

export const metadata = { title: "Home" };

export default async function Home() {
  const u = await currentUser();
  const d = db();
  const qb = d.quickbooks;
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return (
    <>
      <PageHeader title={today} sub={`Signed in as ${u.name}`} />
      <div className="flex flex-col gap-5 p-5 sm:p-8">
        <section aria-label="Key numbers" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Customers" value={d.customers.filter((c) => !c.removed).length} href="/customers" />
          <Stat label="New leads" value={d.leads.filter((l) => l.stage === "new_lead").length} href="/sales" sub="Waiting for first contact" />
          <Stat label="Open invoice balances" value={money(qb.openBalance)} sub={`${qb.unpaidCount} unpaid or partly paid · from QuickBooks`} />
          <div className="rounded-xl border border-line bg-panel p-5">
            <p className="text-sm text-faint">QuickBooks</p>
            <p className="mt-2"><Badge tone="ok">Connected · sandbox (fake)</Badge></p>
            <p className="mt-2 text-sm text-ink-2">Last sync {fmtDate(qb.lastSync, { month: "short", day: "numeric" })}, {new Date(qb.lastSync).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
          </div>
        </section>
        <WhoWeAre />
        <Panel title="What's here so far">
          <p className="text-ink-2">Customers and their cars, the shop board, the scheduling forecast, the sales board (with website leads and one-step conversion on deposit), and a read-only QuickBooks connection. The technician view, purchasing and the customer portal come next. These numbers will grow as those come in, all from real data.</p>
        </Panel>
        <section className="rounded-xl border border-warn/40 bg-warn-bg/30 p-5">
          <h2 className="font-display text-[17px] font-semibold tracking-wide text-warn">Sandbox</h2>
          <p className="mt-1 text-sm text-ink-2">This is a separate copy of VR Command for testing. Every customer, car and number here is made up, and nothing you do here reaches the live app, QuickBooks, email or texts.</p>
          <form action={resetSandbox} className="mt-3"><button className="min-h-10 rounded-lg border border-warn/50 px-4 text-sm font-semibold text-warn hover:bg-warn-bg">Reset sample data</button></form>
        </section>
      </div>
    </>
  );
}
