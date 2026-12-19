"use client";
import { useState, useTransition } from "react";
import { moveJob, deleteJob } from "@/app/actions";
import type { Stage } from "@/lib/types";

const STAGES: [Stage, string][] = [
  ["scheduled", "To be scheduled"], ["booked", "Scheduled"], ["checked_in", "Checked in / baseline"], ["awaiting_lift", "Awaiting lift / not in progress"],
  ["on_lift", "On lift"], ["ready_for_tuning", "Ready for tuning"], ["ready_for_delivery", "Ready for delivery"], ["storage", "Storage"], ["delivered", "Delivered"],
];

export function JobControls({ id, stage, car, showSchedule }: { id: string; stage: Stage; car: string; showSchedule: boolean }) {
  const [pending, start] = useTransition();
  const [picking, setPicking] = useState(false);
  const [date, setDate] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <>
      {showSchedule && !picking && (
        <button className="min-h-10 w-full rounded-md bg-brand text-sm font-semibold text-white hover:bg-brand-hover" type="button" onClick={() => setPicking(true)}>Schedule</button>
      )}
      {picking && (
        <div className="flex gap-1.5">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-9 flex-1 rounded-md border border-line-strong bg-ground px-2 text-xs" aria-label="Build date" />
          <button className="min-h-9 rounded-md bg-brand px-3 text-xs font-semibold text-white disabled:opacity-50" disabled={!date || pending} onClick={() => start(() => moveJob(id, "booked", date))}>Set</button>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <select
          className="min-h-9 w-full rounded-md border border-line-strong bg-ground px-2 text-xs text-muted disabled:opacity-50"
          aria-label={`Move ${car}`}
          value={stage}
          disabled={pending}
          onChange={(e) => {
            const v = e.target.value as Stage;
            if (v === "booked") { setPicking(true); return; }
            start(() => moveJob(id, v));
          }}
        >
          {STAGES.map(([k, l]) => <option key={k} value={k}>{k === stage ? `In: ${l}` : k === "booked" ? "Move to: Scheduled (pick build date)…" : `Move to: ${l}`}</option>)}
          <option value="cancelled">Cancel this job…</option>
        </select>
      </div>
      <span className="flex flex-col gap-1">
        {!confirmDelete ? (
          <button className="min-h-8 w-fit rounded-md px-2 text-xs text-faint hover:bg-[#2a1416] hover:text-bad disabled:opacity-50" type="button" onClick={() => setConfirmDelete(true)}>Delete job</button>
        ) : (
          <span className="flex gap-2 text-xs">
            <button className="min-h-8 rounded-md bg-bad-bg px-2 font-semibold text-bad" onClick={() => start(() => deleteJob(id))}>Delete it</button>
            <button className="min-h-8 px-2 text-faint" onClick={() => setConfirmDelete(false)}>Keep</button>
          </span>
        )}
      </span>
    </>
  );
}
