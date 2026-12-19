import Link from "next/link";
import { AuthCard } from "../AuthCard";
import { signIn } from "../actions";
import { inputCls, btnPrimary } from "@/components/ui";

export const metadata = { title: "Sign in" };

export default function Login() {
  return (
    <AuthCard>
      <form action={signIn} className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-6">
        <input type="hidden" name="next" value="/" />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm text-muted">Email</label>
          <input className={inputCls} id="email" type="email" autoComplete="username" required name="email" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm text-muted">Password</label>
          <input className={inputCls} id="password" type="password" autoComplete="current-password" required name="password" />
        </div>
        <button className={btnPrimary} type="submit">Sign in</button>
        <Link href="/auth/forgot" className="text-center text-sm text-ink-2 underline">Forgot password? / First time signing in?</Link>
        <p className="text-center text-xs text-faint">Staff and customers both sign in here. Customers get their garage invite by email when their deposit is in.</p>
        <p className="text-center text-xs text-warn">Sandbox: any password works. Use owner@sandbox.test, or alex@sandbox.test to see a technician.</p>
      </form>
      <p className="mt-8 text-center text-xs text-faint">
        <Link href="/privacy" className="underline">Privacy Policy</Link> · <Link href="/delete-account" className="underline">Delete your account</Link>
      </p>
    </AuthCard>
  );
}
