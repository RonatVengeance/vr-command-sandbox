import { PageHeader, Panel } from "@/components/ui";
export const metadata = { title: "Notifications" };
export default function Notifications() {
  const items = ["New garage messages", "Parts requests", "New leads", "Tasks assigned to me", "Admin meeting reminders"];
  return (
    <>
      <PageHeader title="Notifications" sub="What you get notified about (sandbox: settings aren't saved and nothing is sent)" />
      <div className="max-w-xl p-5 sm:p-8">
        <Panel>
          <ul className="flex flex-col divide-y divide-line">
            {items.map((i) => <li key={i} className="flex items-center justify-between py-3"><span>{i}</span><input type="checkbox" defaultChecked className="size-5 accent-[#b61f24]" /></li>)}
          </ul>
        </Panel>
      </div>
    </>
  );
}
