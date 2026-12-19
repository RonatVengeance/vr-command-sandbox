import { Inbox } from "@/components/Inbox";
export const metadata = { title: "Messages" };
export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) { const { t } = await searchParams; return <Inbox channel="garage" open={t} base="/messages" />; }
