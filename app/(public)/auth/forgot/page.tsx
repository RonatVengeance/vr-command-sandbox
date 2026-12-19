import Link from "next/link";
import { AuthCard } from "../../AuthCard";
import { forgot } from "../../actions";
import { inputCls, btnPrimary } from "@/components/ui";

export const metadata = { title: "Reset password" };

export default async function Forgot({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <AuthCard>
      <form action={forgot} className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-6">
        {sent && <p className="rounded-lg bg-ok-bg px-3 py-2 text-sm text-ok">If that email has an account, a link is on its way. (Sandbox: no email is actually sent.)</p>}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm text-muted">Email</label>
          <input className={inputCls} id="email" type="email" autoComplete="username" required name="email" />
        </div>
        <button className={btnPrimary} type="submit">Email me a link</button>
        <Link href="/login" className="text-center text-sm text-ink-2 underline">Back to sign in</Link>
      </form>
    </AuthCard>
  );
}
