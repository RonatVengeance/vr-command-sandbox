import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { addPost, likePost, deletePost } from "../../actions";

export const metadata = { title: "VR Family" };

export default async function Community({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "Feed" } = await searchParams;
  const posts = db().posts;
  const TABS = ["Feed", "Chat", "Members", "Cars", "My profile"];
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-col gap-4">
        <div><p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand">Vengeance Racing</p><h1 className="font-display text-3xl font-bold tracking-wide sm:text-4xl">VR Family</h1></div>
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-panel p-1" aria-label="VR Family">
          {TABS.map((t) => <Link key={t} href={`/community?tab=${t}`} className={`flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm font-semibold ${t === tab ? "bg-brand text-white" : "text-ink-2 hover:bg-raised hover:text-ink"}`}>{t}</Link>)}
        </nav>
      </header>
      {tab !== "Feed" ? <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-sm text-faint">{tab} isn&apos;t built yet in the sandbox.</p> : (
        <>
          <form action={addPost} className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
            <label className="sr-only">Write a post</label>
            <textarea className="min-h-20 resize-none rounded-xl border border-line-strong bg-ground p-3 text-[15px] [field-sizing:content] placeholder:text-faint focus:border-brand focus:outline-none" placeholder="Post an update from the shop…" name="body" />
            <div className="flex flex-wrap items-center gap-2"><span className="flex-1" /><button className="min-h-11 rounded-lg bg-brand px-5 font-display font-bold tracking-wide text-white hover:bg-brand-hover" type="submit">Post</button></div>
          </form>
          <div className="flex flex-col gap-4">
            {posts.map((p) => (
              <article key={p.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4 sm:p-5">
                <header className="flex items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-raised text-sm font-semibold ring-1 ring-line-strong">{p.author[0]}</span>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5"><span className="font-semibold text-ink">{p.author}</span>{p.shop && <span className="rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Shop</span>}</span>
                    <p className="truncate text-xs text-faint">{fmtDate(p.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
                  </div>
                </header>
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink-2">{p.body}</p>
                {p.comments.map((c) => <p key={c.id} className="rounded-lg bg-raised px-3 py-2 text-sm"><span className="font-semibold">{c.author}</span> {c.body}</p>)}
                <footer className="flex flex-wrap items-center gap-1 border-t border-line pt-2">
                  <form action={likePost.bind(null, p.id)}><button className={`flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm hover:bg-raised ${p.liked ? "text-brand" : "text-ink-2"}`}>♥ {p.likes}<span className="sr-only">likes</span></button></form>
                  <span className="flex min-h-10 items-center rounded-lg px-2.5 text-sm text-ink-2">Comment</span>
                  <span className="flex-1" />
                  <form action={deletePost.bind(null, p.id)}><button className="min-h-9 rounded-lg px-2 text-xs text-faint hover:bg-raised hover:text-bad">Delete</button></form>
                </footer>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
