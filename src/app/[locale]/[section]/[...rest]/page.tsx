import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { subRoutes } from "@/data/nav";
import { pageLabel } from "@/lib/labels";

type Params = Promise<{ section: string; rest: string[] }>;

export function generateStaticParams() {
  return subRoutes.map(([section, ...rest]) => ({ section, rest }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { section, rest } = await params;
  const label = await pageLabel([section, ...rest]);
  return { title: label ?? undefined, robots: { index: false, follow: true } };
}

export default async function SubPage({ params }: { params: Params }) {
  const { section, rest } = await params;
  const label = await pageLabel([section, ...rest]);
  if (!label) notFound();
  return <ComingSoon label={label} />;
}
