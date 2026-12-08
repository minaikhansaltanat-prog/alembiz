import Image from "next/image";
import { BadgeCheck, Quote } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { rd } from "@/lib/css";

const facts = ["maksm", "hyperion", "forum"] as const;

export async function President() {
  const t = await getTranslations("home.president");
  return (
    <section id="president" aria-labelledby="president-title" className="section-y">
      <div className="shell">
        <div className="band-navy on-dark grain overflow-hidden rounded-[32px] border border-rule shadow-pop">
          <div className="grid gap-10 p-6 md:p-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-14 lg:p-14">
            <div className="relative" data-reveal>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-rule-strong">
                <Image
                  src="https://placehold.co/760x950/172852/E6C77A.png?text=Photo"
                  alt={t("photoAlt")}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 380px, 90vw"
                  className="object-cover"
                />
                <div className="absolute bottom-4 start-4">
                  <Placeholder what={t("photoAlt")} />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center" data-reveal style={rd(100)}>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h2 id="president-title" className="h2 mt-4">
                {t("name")}
              </h2>
              <p className="mt-2 text-base text-muted">{t("role")}</p>

              <figure className="mt-8">
                <Quote aria-hidden size={36} strokeWidth={1.4} className="text-gold-500" />
                <blockquote className="quote mt-3 font-quote text-2xl italic leading-snug md:text-[1.75rem]">
                  <p>{t("quote")}</p>
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 text-sm text-muted">
                  <span aria-hidden className="h-px w-6 bg-gold-500" />
                  {t("name")}
                </figcaption>
              </figure>

              <h3 className="eyebrow mt-10">{t("factsTitle")}</h3>
              <ul className="mt-4 grid list-none gap-4 p-0">
                {facts.map((f) => (
                  <li key={f} className="flex gap-3">
                    <BadgeCheck aria-hidden size={22} strokeWidth={1.8} className="mt-0.5 shrink-0 text-gold-300" />
                    <p className="text-base">
                      {t(`facts.${f}.text`)}
                      <span className="mt-0.5 block text-sm text-gold-ink">{t(`facts.${f}.source`)}</span>
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-10">
                <LinkButton href="/president" variant="gold" arrow>
                  {t("cta")}
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
