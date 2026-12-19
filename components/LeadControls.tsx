"use client";
import { useTransition } from "react";
import { moveLead, addLeadToQB } from "@/app/actions";
import type { LeadStage } from "@/lib/types";

const STAGES: [LeadStage, string][] = [["new_lead", "New leads"], ["initial_contact", "Sent initial contact"], ["in_process", "In process"], ["quote_sent", "Quote sent"], ["deposit", "Deposit / ready to schedule"], ["won", "Won"], ["dead", "Dead lead"]];

export function LeadControls({ id, name, stage, inQB }: { id: string; name: string; stage: LeadStage; inQB: boolean }) {
  const [pending, start] = useTransition();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <button className="min-h-8 rounded-md border border-line-strong px-2 text-xs font-semibold text-ink-2 hover:bg-[#2e2f34] disabled:opacity-50" type="button" disabled={inQB || pending} onClick={() => start(() => addLeadToQB(id))}>{inQB ? "In QuickBooks (sandbox)" : "Add to QuickBooks"}</button>
      </div>
      <div className="flex flex-col gap-1">
        <select className="min-h-9 w-full rounded-md border border-line-strong bg-ground px-2 text-xs text-muted disabled:opacity-50" aria-label={`Move ${name}`} value={stage} disabled={pending} onChange={(e) => start(() => moveLead(id, e.target.value as LeadStage))}>
          {STAGES.map(([k, l]) => <option key={k} value={k}>{k === stage ? `In: ${l}` : `Move to: ${l}`}</option>)}
        </select>
      </div>
    </>
  );
}
export function Revive({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return <button className="inline-flex min-h-9 items-center rounded-md border border-line-strong px-2.5 text-xs font-semibold text-ink-2 hover:bg-raised disabled:opacity-60" type="button" disabled={pending} onClick={() => start(() => moveLead(id, "in_process"))}>Move to In process</button>;
}
