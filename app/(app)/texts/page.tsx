import { Inbox } from "@/components/Inbox";
export const metadata = { title: "Texts" };
export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) { const { t } = await searchParams; return <Inbox channel="text" open={t} base="/texts" />; }
