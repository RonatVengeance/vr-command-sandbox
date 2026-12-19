"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavGroup = { href: string; label: string; badge?: number }[];

const base = "flex min-h-10 items-center gap-2 rounded-lg px-3 text-[15px] transition-colors";
const on = "bg-[#26272b] font-semibold text-white shadow-[inset_3px_0_0_#b61f24]";
const off = "text-muted hover:bg-raised hover:text-ink";

export function Nav({ groups, user, role, signOut }: { groups: NavGroup[]; user: string; role: string; signOut: () => Promise<void> }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  // pick the most specific match so "/purchasing/order" doesn't also light up "/purchasing"
  const all = groups.flat().map((i) => i.href).filter(active).sort((a, b) => b.length - a.length);
  const current = all[0];
  return (
    <nav className="flex w-full print:hidden flex-col gap-1 border-b border-line bg-rail p-4 md:sticky md:top-0 md:h-dvh md:w-60 md:flex-none md:border-r md:border-b-0" aria-label="Main">
      <div className="flex items-center gap-2.5 px-2 pb-4">
        <Image src="/brand/vr-mark.png" alt="Vengeance Racing" width={1765} height={582} className="h-[22px] w-auto" priority />
        <span className="font-display text-[15px] font-bold tracking-[0.14em]">COMMAND</span>
        <span className="ml-auto rounded bg-warn-bg px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-warn" title="Sandbox copy with sample data">SANDBOX</span>
      </div>
      <div className="nav-scroll flex flex-col gap-3 md:-mr-3 md:min-h-0 md:flex-1 md:gap-5 md:overflow-y-scroll md:pr-2">
        {groups.map((g, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex flex-wrap gap-1 md:flex-col">
              {g.map((it) => (
                <Link key={it.href} href={it.href} className={`${base} ${it.href === current ? on : off}`}>
                  {it.label}
                  {!!it.badge && <span className="ml-auto rounded-full bg-brand px-1.5 text-xs font-semibold text-white">{it.badge}</span>}
                </Link>
              ))}
            </div>
          </div>
        ))}
        <div className="hidden flex-col gap-1 px-3 pb-2 md:flex">
          <span className="text-xs font-semibold tracking-wider text-faint">COMING IN LATER PHASES</span>
          <span className="text-sm text-faint">Documents to sign</span>
        </div>
      </div>
      <div className="mt-2 hidden flex-none border-t border-line px-2 pt-4 md:block">
        <p className="text-sm font-semibold">{user}</p>
        <p className="text-xs text-faint">{role}</p>
        <div className="mt-2 flex gap-3 text-xs">
          <Link className="text-ink-2 underline" href="/notifications">Notifications</Link>
          <form action={signOut}><button className="text-ink-2 underline">Sign out</button></form>
        </div>
      </div>
    </nav>
  );
}
