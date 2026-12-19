"use client";
import { useState, useTransition } from "react";
import { askVR } from "@/app/actions/askvr";

export function AskVR() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<{ me: boolean; text: string }[]>([]);
  const [pending, start] = useTransition();
  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    setLog((l) => [...l, { me: true, text }]);
    setQ("");
    start(async () => {
      const a = await askVR(text);
      setLog((l) => [...l, { me: false, text: a }]);
    });
  }
  return (
    <>
      {open && (
        <div className="fixed right-4 bottom-22 z-40 flex h-[480px] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-[0_8px_30px_rgba(0,0,0,0.5)] sm:right-6 sm:bottom-24">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="font-display font-bold tracking-wide">Ask VR</span>
            <button className="text-sm text-faint hover:text-ink" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4 text-sm">
            {log.length === 0 && <p className="text-faint">Ask about a build, a customer or the shop. (Sandbox: answers come from sample data, not AI.)</p>}
            {log.map((m, i) => (
              <p key={i} className={`max-w-[85%] rounded-xl px-3 py-2 ${m.me ? "self-end bg-brand text-white" : "self-start bg-raised text-ink-2"}`}>{m.text}</p>
            ))}
            {pending && <p className="text-faint">Thinking…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} className="min-h-10 flex-1 rounded-lg border border-line-strong bg-ground px-3 text-sm" placeholder="Ask a question" />
            <button className="min-h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover">Ask</button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed right-4 bottom-4 z-40 flex h-14 items-center gap-2 rounded-full bg-brand px-5 font-display text-base font-bold tracking-wide text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10 hover:bg-brand-hover sm:right-6 sm:bottom-6"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" /></svg>
        Ask VR
      </button>
    </>
  );
}
