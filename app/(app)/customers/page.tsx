import { ClientPortal } from "@/components/ClientPortal";
export const metadata = { title: "Client Portal" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <ClientPortal q={q} />;
}
