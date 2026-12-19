import Image from "next/image";
import Link from "next/link";

export function LegalPage({ html }: { html: string }) {
  return (
    <div className="min-h-dvh bg-ground">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
          <Link href="/"><Image src="/brand/vr-mark.png" alt="Vengeance Racing" width={1765} height={582} className="h-8 w-auto" /></Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10" dangerouslySetInnerHTML={{ __html: html }} />
      <footer className="border-t border-line py-6 text-center text-xs text-faint">
        R&amp;C Engineering, LLC d/b/a Vengeance Racing · 241 Castleberry Industrial Dr, Cumming, GA 30040 · (678) 513-7105 ·{" "}
        <Link className="underline" href="/privacy">Privacy</Link> · <Link className="underline" href="/terms">Terms</Link> · <Link className="underline" href="/delete-account">Delete your account</Link>
      </footer>
    </div>
  );
}
