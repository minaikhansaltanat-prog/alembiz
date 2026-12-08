import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { topSections } from "@/data/nav";
import { pageLabel } from "@/lib/labels";

export function generateStaticParams() {
  return topSections.map((section) => ({ section }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const label = await pageLabel([section]);
  return { title: label ?? undefined, robots: { index: false, follow: true } };
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const label = await pageLabel([section]);
  if (!label) notFound();
  return <ComingSoon label={label} />;
}
