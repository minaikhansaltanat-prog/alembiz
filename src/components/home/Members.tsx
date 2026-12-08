import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { MembersRibbon } from "./MembersRibbon";

const filterKeys = ["all", "business", "art", "science", "media"] as const;
const communities = ["business", "art", "science", "media", "business", "science", "art", "media"];

export async function Members() {
  const t = await getTranslations("home.members");
  const common = await getTranslations("common");
  return (
    <section id="members" aria-labelledby="members-title" className="band-tint section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="members-title" lead={t("lead")} />
        <div className="mt-10" data-reveal>
          <MembersRibbon
            cards={communities.map((community, i) => ({ id: i + 1, community }))}
            filters={filterKeys.map((k) => ({ key: k, label: t(`filters.${k}`) }))}
            labels={{ filter: t("filterLabel"), list: t("title"), name: t("cardName"), meta: t("cardMeta"), empty: t("empty"), placeholder: common("placeholder") }}
          />
        </div>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="text-sm text-muted">{t("note")}</p>
          <ArrowLink href="/members">{t("cta")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
