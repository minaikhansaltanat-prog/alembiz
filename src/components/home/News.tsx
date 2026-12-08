import Image from "next/image";
import { Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";

// No invented news: empty-state cards until the media team publishes. BRICS video is embedded from official channels only
// (youtube-nocookie); TODO(client): official video URL.
export async function News() {
  const t = await getTranslations("home.news");
  const common = await getTranslations("common");
  return (
    <section id="news" aria-labelledby="news-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="news-title" lead={t("empty")} />

        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div data-reveal>
            <div className="card relative grid aspect-video place-items-center overflow-hidden" style={{ background: "linear-gradient(135deg,#172852,#0f1e45)" }}>
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / 0.5) 1px, transparent 1.4px)", backgroundSize: "16px 16px" }} aria-hidden />
              <span className="relative inline-flex size-20 items-center justify-center rounded-full bg-gold-500 text-navy" aria-hidden>
                <Play size={32} strokeWidth={2} fill="currentColor" className="translate-x-0.5 rtl:-translate-x-0.5 rtl:-scale-x-100" />
              </span>
              <span className="todo absolute bottom-4 start-4">{common("placeholder")}</span>
            </div>
            <h3 className="h4 mt-5">{t("videoTitle")}</h3>
            <p className="mt-1.5 max-w-xl text-sm text-muted">{t("videoNote")}</p>
          </div>

          <ul className="grid list-none content-start gap-5 p-0">
            {[1, 2].map((n, i) => (
              <li key={n} className="card flex gap-4 overflow-hidden p-3 pe-5" data-reveal style={rd(80 + i * 80)}>
                <Image src="https://placehold.co/320x220/D6E0F3/233D7A.png?text=Photo" alt="" width={160} height={110} unoptimized className="h-[110px] w-[160px] shrink-0 rounded-xl object-cover" />
                <div className="flex min-w-0 flex-col justify-center gap-1.5">
                  <p className="font-heading text-base font-semibold leading-snug">{t("cardTitle")}</p>
                  <p className="text-sm text-muted">{t("cardMeta")}</p>
                  <span className="todo mt-1 self-start">{common("placeholder")}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10" data-reveal>
          <ArrowLink href="/media">{t("cta")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
