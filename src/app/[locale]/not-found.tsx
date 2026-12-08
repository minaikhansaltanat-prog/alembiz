import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="band-navy on-dark grain" style={{ paddingTop: "calc(var(--header-h) + 96px)", paddingBottom: 120, minHeight: "78svh" }}>
      <div className="shell max-w-4xl">
        <p className="eyebrow">404</p>
        <h1 className="h1 mt-4">{t("title")}</h1>
        <p className="lead mt-6 max-w-2xl">{t("text")}</p>
        <div className="mt-10">
          <LinkButton href="/" variant="gold" arrow>
            {t("back")}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
