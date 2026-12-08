import { getTranslations } from "next-intl/server";
import { BricsMap } from "@/components/home/BricsMap";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { bricsInvited, bricsMembers, bricsPartners, KAZAKHSTAN } from "@/data/brics";
import { loose } from "@/lib/t";
import { CountryExplorer, type Country, type Kind } from "./CountryExplorer";

// Partner countries whose own start date is known from the sources (Kazakhstan has its own status line).
const sinceIds = ["860", "704"];

const legendKinds: { k: Kind; key: string }[] = [
  { k: "member", key: "member" },
  { k: "partner", key: "partner" },
  { k: "invited", key: "invited" },
  { k: "kz", key: "kazakhstan" },
];

export async function Countries() {
  const t = await getTranslations("bricsPage.countries");
  const tt = loose(t);
  const home = loose(await getTranslations("home.brics"));
  const common = await getTranslations("common");

  const country = (id: string, kind: Kind): Country => ({
    id,
    kind,
    name: home(`countries.${id}`),
    since: sinceIds.includes(id) ? tt(`since.${id}`) : undefined,
  });
  const countries = [
    ...bricsMembers.map((id) => country(id, "member")),
    ...bricsInvited.map((id) => country(id, "invited")),
    ...bricsPartners.map((id) => country(id, id === KAZAKHSTAN ? "kz" : "partner")),
  ];
  const names = Object.fromEntries(countries.map((c) => [c.id, c.name]));

  return (
    <section id="countries" aria-labelledby="countries-title" className="band-navy on-dark grain section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="countries-title" lead={t("lead")} />
        <div className="mt-12" data-reveal>
          <CountryExplorer
            countries={countries}
            groups={[
              { key: "members", title: home("listMembers"), ids: [...bricsMembers] },
              { key: "invited", title: home("listInvited"), ids: [...bricsInvited] },
              { key: "partners", title: home("listPartners"), ids: [...bricsPartners] },
            ]}
            legend={legendKinds.map(({ k, key }) => ({ k, label: home(`legend.${key}`) }))}
            kindText={{ member: tt("kind.member"), invited: tt("kind.invited"), partner: tt("kind.partner"), kz: tt("kind.kz") }}
            labels={{ panel: t("panel"), pick: t("pick"), data: t("data"), dataNote: t("dataNote") }}
            dataMark={<Placeholder what={common("todoConfirm")} />}
            initial={KAZAKHSTAN}
          >
            <BricsMap label={home("mapLabel")} names={names} />
          </CountryExplorer>
        </div>
        <p className="mt-10 max-w-3xl text-sm text-muted">{home("footnote")}</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">{home("source")}</p>
      </div>
    </section>
  );
}
