"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button className="min-h-11 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover" type="button"
      onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? "Copied" : "Copy"}
    </button>
  );
}

export function JumpSelect({ total, groups }: { total: number; groups: { label: string; options: { value: string; label: string }[] }[] }) {
  const router = useRouter();
  return (
    <label className="flex w-full max-w-md items-center gap-2 rounded-xl border border-line-strong bg-panel px-3">
      <span className="text-faint">🚗</span>
      <span className="sr-only">Jump to a build</span>
      <select className="min-h-11 w-full bg-transparent text-sm font-semibold text-ink" defaultValue="" onChange={(e) => e.target.value && router.push(e.target.value)}>
        <option value="" disabled>Jump to a build ({total} in the shop)</option>
        {groups.map((g) => <optgroup key={g.label} label={g.label}>{g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>)}
      </select>
    </label>
  );
}
