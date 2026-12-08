import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";

// Closing line is taken from the founder's document "BRICS и ALEMBIZ": no promises, only conditions.
export async function Closing() {
  const t = await getTranslations("bricsPage.closing");
  const common = await getTranslations("common");
  return (
    <section aria-labelledby="brics-closing-title" className="band-navy on-dark grain section-y">
      <div className="shell">
        <div className="max-w-3xl" data-reveal>
          <h2 id="brics-closing-title" className="h2">
            {t("title")}
          </h2>
          <p className="lead mt-5">{t("lead")}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="/membership/apply" variant="gold" arrow>
              {common("join")}
            </LinkButton>
            <LinkButton href="/about/how" variant="outline">
              {t("secondary")}
            </LinkButton>
          </div>
        </div>
        <StatusDisclaimer variant="block" className="mt-12 max-w-3xl" />
      </div>
    </section>
  );
}
