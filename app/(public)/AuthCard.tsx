import Image from "next/image";
import type { ReactNode } from "react";

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Image src="/brand/vr-mark.png" alt="Vengeance Racing" width={1765} height={582} className="h-12 w-auto" priority />
          <p className="font-display text-sm font-semibold tracking-[0.2em] text-muted">VR COMMAND</p>
          <p className="rounded bg-warn-bg px-2 py-0.5 text-xs font-semibold text-warn">SANDBOX · sample data only</p>
        </div>
        {children}
      </div>
    </div>
  );
}
