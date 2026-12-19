import { LegalPage } from "../LegalPage";
export const metadata = { title: "Terms" };
const html = `<h1 class="font-display text-3xl font-bold sm:text-4xl">Terms</h1><p class="mt-6 text-[15px] text-ink-2">Placeholder in the sandbox. The live Terms page wasn't copied.</p>`;
export default function Page() { return <LegalPage html={html} />; }
