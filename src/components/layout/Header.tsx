import { getTranslations } from "next-intl/server";
import { navSections } from "@/data/nav";
import { loose } from "@/lib/t";
import { HeaderClient, type NavItem } from "./HeaderClient";

// The server part resolves every label, so the client bundle carries strings only (no message catalogue).
export async function Header() {
  const t = await getTranslations("nav");
  const common = await getTranslations("common");
  const lang = await getTranslations("lang");
  const theme = await getTranslations("theme");
  const nav = loose(t);

  const items: NavItem[] = navSections.map((s) => ({
    key: s.key,
    href: s.href,
    label: nav(`items.${s.key}.label`),
    links: s.links.map((l) => ({ href: l.href, label: nav(`items.${s.key}.links.${l.key}`), todo: l.todo ? common("todoConfirm") : undefined })),
  }));

  return (
    <HeaderClient
      items={items}
      labels={{
        primary: t("primary"),
        menu: t("menu"),
        closeMenu: t("closeMenu"),
        home: t("home"),
        join: common("join"),
        todo: common("placeholder"),
        lang: lang("label"),
        langChoose: lang("choose"),
        theme: theme("toggle"),
        motionOff: common("motionOff"),
        motionOn: common("motionOn"),
        goTo: t("goTo"),
      }}
    />
  );
}
