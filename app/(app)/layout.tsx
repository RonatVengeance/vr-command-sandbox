import { Nav, type NavGroup } from "@/components/Nav";
import { AskVR } from "@/components/AskVR";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { roleLabel } from "@/lib/format";
import { signOut } from "../(public)/actions";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const d = db();
  const unread = (ch: "garage" | "text") => d.threads.filter((t) => t.channel === ch).reduce((n, t) => n + t.unread, 0);
  const owner = d.customers[0];
  const tech = user.role === "technician" || user.role === "tuner";
  const groups: NavGroup[] = tech
    ? [[{ href: "/tech", label: "My jobs" }, { href: "/purchasing", label: "Parts requests" }, { href: "/progress", label: "Progress photos" }, { href: "/community", label: "VR Family" }], [{ href: "/meeting/note", label: "Send a note" }]]
    : [
        [{ href: "/", label: "Home" }, { href: "/calendar", label: "Calendar" }, { href: `/customers/${owner.id}/garage`, label: "My Garage" }],
        [
          { href: "/shop", label: "Shop board" }, { href: "/schedule", label: "Forecast" }, { href: "/reports", label: "Reports" }, { href: "/books", label: "Books" },
          { href: "/tech", label: "Tech view" }, { href: "/efficiency", label: "Efficiency" }, { href: "/pay", label: "Pay sheet" },
          { href: "/purchasing/order", label: "Build boxes" }, { href: "/purchasing", label: "Parts requests" },
          { href: "/progress", label: "Progress photos" }, { href: "/media", label: "Pro photos" }, { href: "/social", label: "Social posts" },
        ],
        [{ href: "/sales", label: "Sales" }, { href: "/messages", label: "Messages", badge: unread("garage") }, { href: "/texts", label: "Texts", badge: unread("text") }, { href: "/portal", label: "Client Portal" }, { href: "/community", label: "VR Family" }],
        [{ href: "/meeting", label: "Admin meeting" }, { href: "/tasks", label: "Tasks" }, { href: "/meeting/note", label: "Send a note" }],
        [{ href: "/settings/quickbooks", label: "QuickBooks" }, { href: "/settings/staff", label: "Staff" }],
      ];
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <Nav groups={groups} user={user.name} role={roleLabel(user.role)} signOut={signOut} />
      <main className="w-full min-w-0 flex-1">{children}</main>
      <AskVR />
    </div>
  );
}
