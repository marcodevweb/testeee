import { PublicShowcase } from "@/components/showcase/public-showcase";
import { getDemoStore } from "@/lib/data/demo-store";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ produto?: string }>;
}) {
  const { produto } = await searchParams;
  const data = getDemoStore();

  return <PublicShowcase initialData={data} initialProductId={produto ?? null} />;
}
