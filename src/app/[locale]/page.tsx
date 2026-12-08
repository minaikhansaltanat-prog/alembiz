import type { Metadata } from "next";
import { BricsSection } from "@/components/home/BricsSection";
import { Clusters } from "@/components/home/Clusters";
import { Ecosystem } from "@/components/home/Ecosystem";
import { EventSection } from "@/components/home/EventSection";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { How } from "@/components/home/How";
import { Members } from "@/components/home/Members";
import { News } from "@/components/home/News";
import { Partners } from "@/components/home/Partners";
import { President } from "@/components/home/President";
import { Problem } from "@/components/home/Problem";
import { Why } from "@/components/home/Why";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternates(locale) };
}

// Block order follows the content plan: problem -> BRICS -> how it works -> clusters -> projects -> president -> members
// -> event -> why join -> partners -> news -> request form.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <BricsSection />
      <How />
      <Clusters />
      <Ecosystem />
      <President />
      <Members />
      <EventSection />
      <Why />
      <Partners />
      <News />
      <FinalCta />
    </>
  );
}
