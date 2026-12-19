import Link from "next/link";
import { PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { reply } from "@/app/actions";

export function Inbox({ channel, open, base }: { channel: "garage" | "text"; open?: string; base: string }) {
  const d = db();
  const threads = d.threads.filter((t) => t.channel === channel);
  const t = threads.find((x) => x.id === open);
  const name = (cid: string) => d.customers.find((c) => c.id === cid)?.name ?? "Customer";
  return (
    <>
      <PageHeader title={channel === "garage" ? "Messages" : "Texts"} sub={channel === "garage" ? "Messages from customers' garages" : "Text messages with customers (sandbox: nothing is actually sent)"} />
      <div className="grid min-h-[60vh] md:grid-cols-[300px_1fr]">
        <ul className="divide-y divide-line border-b border-line md:border-r md:border-b-0">
          {threads.map((x) => (
            <li key={x.id}>
              <Link href={`${base}?t=${x.id}`} className={`flex items-center justify-between gap-2 px-5 py-3 hover:bg-raised ${x.id === open ? "bg-raised" : ""}`}>
                <span className="min-w-0"><span className="block truncate font-semibold">{name(x.customerId)}</span><span className="block truncate text-sm text-faint">{x.messages.at(-1)?.body}</span></span>
                {x.unread > 0 && <span className="rounded-full bg-brand px-1.5 text-xs font-semibold text-white">{x.unread}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <section className="flex flex-col p-5 sm:p-8">
          {!t ? <p className="text-sm text-faint">Pick a conversation.</p> : (
            <>
              <h2 className="mb-4 font-display text-lg font-semibold">{name(t.customerId)}</h2>
              <div className="flex flex-1 flex-col gap-2">
                {t.messages.map((m) => (
                  <div key={m.id} className={`max-w-[75%] ${m.fromShop ? "self-end text-right" : "self-start"}`}>
                    <p className={`rounded-xl px-3 py-2 text-sm ${m.fromShop ? "bg-brand text-white" : "bg-raised"}`}>{m.body}</p>
                    <p className="mt-0.5 text-xs text-faint">{m.author} · {fmtDate(m.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
                  </div>
                ))}
              </div>
              <form action={reply.bind(null, t.id)} className="mt-4 flex gap-2">
                <input className={inputCls} name="body" placeholder="Write a reply" />
                <button className={btnPrimary}>Send</button>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
}
