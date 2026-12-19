"use client";
import { useRef, useTransition } from "react";
import { addPhotos, didntShoot, markPosted } from "@/app/actions";

// Photos picked here are only counted; the sandbox doesn't store the image files.
export function AddPhotos({ jobId, kind, label, className }: { jobId: string; kind: "progress" | "pro"; label: string; className: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <input ref={ref} className="hidden" type="file" accept="image/*" multiple onChange={(e) => { const n = e.target.files?.length ?? 0; if (n) start(() => addPhotos(jobId, kind, n)); e.target.value = ""; }} />
      <button className={className} type="button" disabled={pending} onClick={() => ref.current?.click()}>{pending ? "Adding…" : label}</button>
    </>
  );
}
export function DidntShoot({ jobId }: { jobId: string }) {
  const [pending, start] = useTransition();
  return <button className="min-h-10 whitespace-nowrap rounded-lg border border-line-strong bg-raised px-3 text-xs font-semibold hover:bg-[#2e2f34] disabled:opacity-50" type="button" disabled={pending} onClick={() => start(() => didntShoot(jobId))}>Didn&apos;t shoot</button>;
}
export function PostedButton({ jobId, posted }: { jobId: string; posted: boolean }) {
  const [pending, start] = useTransition();
  return posted
    ? <button className="min-h-10 whitespace-nowrap rounded-lg border border-line-strong bg-raised px-3 text-xs font-semibold hover:bg-[#2e2f34] disabled:opacity-50" type="button" disabled={pending} onClick={() => start(() => markPosted(jobId, false))}>Undo</button>
    : <button className="min-h-10 whitespace-nowrap rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50" type="button" disabled={pending} onClick={() => start(() => markPosted(jobId, true))}>Posted</button>;
}
