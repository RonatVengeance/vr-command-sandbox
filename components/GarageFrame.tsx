import Link from "next/link";
import type { ReactNode } from "react";

export function GarageFrame({ customerId, name, children }: { customerId: string; name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#1f1213] px-5 py-3 text-sm sm:px-8">
        <span>Viewing <strong>{name}</strong>&apos;s garage as they see it. <span className="text-faint">Hidden photos don&apos;t show here.</span></span>
        <Link className="text-ink-2 underline" href={`/customers/${customerId}`}>Back to the customer</Link>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"><div className="flex flex-col gap-5 pt-5">{children}</div></div>
    </div>
  );
}
