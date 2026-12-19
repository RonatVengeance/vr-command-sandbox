import { PageHeader } from "@/components/ui";
import { WhoWeAre } from "@/components/WhoWeAre";
import { currentUser } from "@/lib/auth";
import { resetSandbox } from "../actions";

export const metadata = { title: "Home" };

export default async function Home() {
  const u = await currentUser();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return (
    <>
      <PageHeader title={today} sub={`Signed in as ${u.name}`} />
      <div className="flex flex-col gap-5 p-5 sm:p-8">
        <WhoWeAre />
        <section className="rounded-xl border border-warn/40 bg-warn-bg/30 p-5">
          <h2 className="font-display text-[17px] font-semibold tracking-wide text-warn">Sandbox</h2>
          <p className="mt-1 text-sm text-ink-2">This is a separate copy of VR Command for testing. Every customer, car and number here is made up, and nothing you do here reaches the live app, QuickBooks, email or texts.</p>
          <form action={resetSandbox} className="mt-3"><button className="min-h-10 rounded-lg border border-warn/50 px-4 text-sm font-semibold text-warn hover:bg-warn-bg">Reset sample data</button></form>
        </section>
      </div>
    </>
  );
}
