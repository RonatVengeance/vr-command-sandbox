"use client";
import { useTransition } from "react";
import { moveJob } from "@/app/actions";
import type { Stage } from "@/lib/types";

const STEPS: [Stage, string][] = [["checked_in", "Checked in / baseline"], ["on_lift", "On lift"], ["ready_for_tuning", "Ready for tuning"], ["ready_for_delivery", "Ready for delivery"], ["awaiting_lift", "Not in progress"]];

export function TechStage({ id, stage }: { id: string; stage: Stage }) {
  const [pending, start] = useTransition();
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {STEPS.map(([k, l]) => (
        <button key={k} disabled={k === stage || pending} onClick={() => start(() => moveJob(id, k))}
          className={`min-h-14 rounded-lg border px-3 text-sm font-semibold leading-tight ${k === stage ? "border-brand bg-brand text-white" : "border-line-strong bg-raised text-ink hover:bg-[#2e2f34] disabled:opacity-50"}`}>{l}</button>
      ))}
    </div>
  );
}
