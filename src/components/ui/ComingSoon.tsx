import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";

// Placeholder for sections that are in the build order but not written yet (never indexed).
export async function ComingSoon({ label }: { label: string }) {
  const t = await getTranslations("comingSoon");
  return (
    <section className="band-navy on-dark grain" style={{ paddingTop: "calc(var(--header-h) + 96px)", paddingBottom: 120, minHeight: "78svh" }}>
      <div className="shell max-w-4xl">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="h1 mt-4">{label}</h1>
        <p className="lead mt-6 max-w-2xl">{t("title")}</p>
        <p className="mt-3 max-w-2xl text-muted">{t("text")}</p>
        <div className="mt-10">
          <LinkButton href="/" variant="gold" arrow>
            {t("back")}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
