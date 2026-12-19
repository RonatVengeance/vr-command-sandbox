import Link from "next/link";
import type { ReactNode } from "react";

// Class strings copied from the live app's markup so the copy renders the same.
export const inputCls =
  "min-h-11 w-full rounded-lg border border-line-strong bg-ground px-3 text-[15px] text-ink placeholder:text-faint focus:border-[#6b6e76] focus:outline-none";
const btnBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold tracking-wide transition-colors disabled:opacity-50 disabled:pointer-events-none";
export const btnPrimary = `${btnBase} bg-brand text-white hover:bg-brand-hover font-display`;
export const btnSecondary = `${btnBase} bg-[#26272b] text-ink hover:bg-[#2e2f34]`;
export const btnOutline = `${btnBase} border border-line-strong text-ink hover:bg-raised`;

export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end gap-3 border-b border-line px-5 py-5 sm:px-8">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl font-bold tracking-wide sm:text-[28px]">{title}</h1>
        {sub && <div className="mt-1 text-sm text-faint">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, children, className = "", right }: { title?: ReactNode; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <section className={`rounded-xl border border-line bg-panel p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[17px] font-semibold tracking-wide">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

type Tone = "neutral" | "ok" | "warn" | "info" | "bad";
const tones: Record<Tone, string> = {
  neutral: "bg-[#26272b] text-[#e6e6e6]",
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  info: "bg-info-bg text-info",
  bad: "bg-bad-bg text-bad",
};
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
export function tagTone(t: string): Tone {
  if (t.startsWith("Waiting") || t.startsWith("Awaiting") || t === "Follow up") return "warn";
  if (t === "Returning") return "info";
  return "neutral";
}

export function Pills({ items, label, className = "" }: { items: { href: string; label: ReactNode; active: boolean }[]; label: string; className?: string }) {
  return (
    <nav className={`flex flex-wrap gap-1.5 ${className}`} aria-label={label}>
      {items.map((it, i) => (
        <Link
          key={i}
          href={it.href}
          className={`min-h-9 rounded-full border px-4 py-1.5 text-sm ${it.active ? "border-ink bg-ink font-semibold text-ground" : "border-line-strong text-ink-2 hover:bg-raised"}`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}

export function Stat({ label, value, sub, href }: { label: string; value: ReactNode; sub?: ReactNode; href?: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <p className="text-sm text-faint">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold">{href ? <Link className="hover:underline" href={href}>{value}</Link> : value}</p>
      {sub && <div className="mt-1 text-sm text-muted">{sub}</div>}
    </div>
  );
}

export function Score({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-line bg-panel p-4">
      <p className="text-xs uppercase tracking-wide text-faint">{label}</p>
      <p className="font-display text-[28px] font-bold leading-tight tabular-nums">{value}</p>
      {sub && <div className="flex flex-wrap items-center gap-x-2 text-xs text-faint">{sub}</div>}
    </div>
  );
}

export function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-sm text-muted">{label}</label>
      {children}
      {hint && <p className="text-xs text-faint">{hint}</p>}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-faint">{children}</p>;
}
