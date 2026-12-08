import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/Logo";
import { Placeholder } from "@/components/ui/Placeholder";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";

const columns = [
  { key: "club", links: [["about", "/about"], ["brics", "/brics"], ["president", "/president"], ["projects", "/projects"]] },
  { key: "participants", links: [["members", "/members"], ["membership", "/membership"], ["events", "/events"], ["investors", "/investors"]] },
  { key: "media", links: [["media", "/media"], ["contacts", "/contacts"]] },
  { key: "legal", links: [["privacy", "/privacy"], ["terms", "/terms"], ["cookies", "/cookies"], ["legalStatus", "/legal-status"]] },
] as const;

export async function Footer() {
  const t = await getTranslations("footer");
  const tl = t as unknown as (k: string) => string;

  return (
    <footer className="band-deep on-dark grain defer-render pt-16 pb-10">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo variant="lockup" height={44} className="text-white" />
            <p className="mt-5 font-heading text-lg font-semibold tracking-tight text-gold-300" lang="kk">
              {t("tagline")}
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">{t("legalEntity")}</p>
            <p className="mt-1 text-sm text-muted">{t("bin")}</p>
            <p className="mt-6 text-sm text-muted">
              {t("socials")}: <Placeholder />
            </p>
          </div>

          <nav aria-label="ALEMBIZ" className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
            {columns.map((col) => (
              <div key={col.key}>
                <h2 className="eyebrow">{tl(`columns.${col.key}`)}</h2>
                <ul className="mt-3 grid list-none gap-0 p-0">
                  {col.links.map(([key, href]) => (
                    <li key={key}>
                      <Link href={href} className="footer-link">
                        {tl(`links.${key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 border-t border-rule pt-6">
          <StatusDisclaimer />
          <p className="mt-5 text-sm text-muted">
            © ALEMBIZ. {t("rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
