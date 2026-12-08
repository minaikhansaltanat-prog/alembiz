import { Clock, MapPin, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { inaugurationDate } from "@/data/projects";
import { LinkButton } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { Countdown } from "./Countdown";

const program = ["expo", "inauguration", "business", "session"] as const;

export async function EventSection() {
  const t = await getTranslations("home.event");
  const common = await getTranslations("common");
  const facts = [
    { Icon: MapPin, text: t("venue") },
    { Icon: Clock, text: t("length") },
    { Icon: Users, text: t("planned") },
  ];

  return (
    <section id="event" aria-labelledby="event-title" className="band-navy on-dark grain section-y">
      <div className="shell grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="event-title" lead={t("lead")} />
          <ul className="mt-8 flex list-none flex-wrap gap-2.5 p-0" data-reveal>
            {facts.map(({ Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2.5 rounded-full border border-rule-strong px-4 py-2 text-sm">
                <Icon aria-hidden size={17} strokeWidth={1.9} className="text-gold-300" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-10" data-reveal>
            <Countdown
              iso={inaugurationDate}
              labels={{
                label: t("countdown.label"),
                days: t("countdown.days"),
                hours: t("countdown.hours"),
                minutes: t("countdown.minutes"),
                seconds: t("countdown.seconds"),
                tbd: t("countdown.tbd"),
                placeholder: common("placeholder"),
              }}
            />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3" data-reveal>
            <LinkButton href="/events/inauguration" variant="gold" arrow>
              {t("cta")}
            </LinkButton>
            <p className="text-sm text-muted">{t("note")}</p>
          </div>
        </div>

        <div data-reveal style={rd(100)}>
          <h3 className="eyebrow">{t("programTitle")}</h3>
          <ol className="timeline mt-6">
            {program.map((p) => (
              <li key={p}>
                <p className="font-heading text-sm font-semibold text-gold-300">{t(`program.${p}.days`)}</p>
                <h4 className="h4 mt-1">{t(`program.${p}.title`)}</h4>
                <p className="mt-1.5 text-base text-muted">{t(`program.${p}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
