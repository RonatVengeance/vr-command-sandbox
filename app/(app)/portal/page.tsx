import { ClientPortal } from "@/components/ClientPortal";
export const metadata = { title: "Client Portal" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; no_garage?: string }> }) {
  const { q, no_garage } = await searchParams;
  return <ClientPortal q={q} noGarage={!!no_garage} />;
}
