"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Languages, Menu, Moon, Sun, X } from "lucide-react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { htmlLang, localeNames, locales } from "@/i18n/routing";
import { Logo } from "@/components/ui/Logo";
import { MotionToggle } from "@/components/ui/MotionToggle";

// todo: hint text when the label still waits for the client to confirm it.
export type NavItem = { key: string; href: string; label: string; links: { href: string; label: string; todo?: string }[] };
export type HeaderLabels = {
  primary: string;
  menu: string;
  closeMenu: string;
  home: string;
  join: string;
  todo: string;
  lang: string;
  langChoose: string;
  theme: string;
  motionOff: string;
  motionOn: string;
  goTo: string;
};

const THEME_KEY = "alembiz-theme";

/** Pixels by which the bar's content spills past its inner (padded) edge; <= 0 when it fits. Direction-aware. */
function overflowPx(bar: HTMLElement): number {
  const last = bar.lastElementChild as HTMLElement | null;
  if (!last) return 0;
  const cs = getComputedStyle(bar);
  const box = bar.getBoundingClientRect();
  const end = last.getBoundingClientRect();
  const pad = parseFloat(cs.paddingInlineEnd) || 0;
  if (cs.direction === "rtl") return box.left + (parseFloat(cs.borderLeftWidth) || 0) + pad - end.left;
  return end.right - (box.right - (parseFloat(cs.borderRightWidth) || 0) - pad);
}

export function HeaderClient({ items, labels }: { items: NavItem[]; labels: HeaderLabels }) {
  const locale = useLocale();
  const pathname = usePathname();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [drawerKey, setDrawerKey] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const [compact, setCompact] = useState(false);
  const neededWidth = useRef(0);

  const closeAll = useCallback(() => {
    setOpenKey(null);
    setLangOpen(false);
  }, []);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenKey(null), 200);
  };

  // Safety net: when the desktop bar would overflow (long labels in some locales, late font swap),
  // fall back to the burger instead of clipping the call-to-action. The overflow width is remembered
  // so the full bar returns as soon as the viewport is wide enough again. It runs from ResizeObserver
  // callbacks (layout is already clean there), never from a layout effect, so hydration forces no reflow;
  // flipping the mode shows or hides the nav list, which fires the observer again and re-checks.
  const measure = useCallback(() => {
    const bar = barRef.current;
    if (!bar || !window.matchMedia("(min-width: 1280px)").matches) return;
    if (bar.dataset.compact !== "true") {
      const over = overflowPx(bar);
      if (over > 1) {
        neededWidth.current = bar.clientWidth + over;
        setCompact(true);
      }
    } else if (bar.clientWidth >= neededWidth.current) {
      setCompact(false);
    }
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    if (navListRef.current) ro.observe(navListRef.current);
    if (bar.lastElementChild) ro.observe(bar.lastElementChild); // font swap changes label widths, not the bar's own size
    return () => ro.disconnect();
  }, [measure]);

  // Escape closes menus and the drawer; a click outside the bar closes menus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drawer) {
        setDrawer(false);
        burgerRef.current?.focus();
      } else if (openKey || langOpen) {
        closeAll();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) closeAll();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [drawer, openKey, langOpen, closeAll]);

  // Drawer: lock page scroll, move focus in, keep Tab inside.
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !drawerRef.current) return;
      const f = drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", trap);
    };
  }, [drawer]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage can be blocked; the theme still switches for this visit */
    }
  };

  const onBlurItem = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenKey(null);
  };

  return (
    <header className="site-header">
      <div className="site-header__wrap">
        <div className="site-header__bar" ref={barRef} data-compact={compact ? "true" : "false"}>
          <Link href="/" className="site-logo" aria-label={labels.home} onClick={closeAll}>
            <span className="hidden min-[420px]:inline-flex">
              <Logo variant="lockup" height={34} />
            </span>
            <span className="inline-flex min-[420px]:hidden">
              <Logo variant="mark" height={38} />
            </span>
          </Link>

          <nav aria-label={labels.primary} className={`mx-auto hidden${compact ? "" : " min-[1280px]:block"}`}>
            <ul className="nav-list" ref={navListRef}>
              {items.map((item) => {
                const open = openKey === item.key;
                const panelId = `mega-${item.key}`;
                return (
                  <li
                    key={item.key}
                    onMouseEnter={(e) => {
                      if (window.matchMedia("(hover: hover)").matches) {
                        cancelClose();
                        setLangOpen(false);
                        setOpenKey(item.key);
                      }
                      void e;
                    }}
                    onMouseLeave={() => window.matchMedia("(hover: hover)").matches && scheduleClose()}
                    onBlur={onBlurItem}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && open) {
                        e.stopPropagation();
                        setOpenKey(null);
                        (e.currentTarget.querySelector(".nav-btn") as HTMLElement | null)?.focus();
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="nav-btn"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => {
                        setLangOpen(false);
                        setOpenKey(open ? null : item.key);
                      }}
                    >
                      {item.label}
                      <ChevronDown aria-hidden size={15} strokeWidth={2.4} />
                    </button>
                    <div id={panelId} className="mega" data-open={open}>
                      <div className="flex flex-col items-start justify-between gap-6">
                        <div>
                          <p className="eyebrow" style={{ color: "var(--gold-300)" }}>
                            ALEMBIZ
                          </p>
                          <p className="h3 mt-3">{item.label}</p>
                        </div>
                        <Link href={item.href} className="arrow-link" style={{ color: "var(--gold-300)" }} onClick={closeAll}>
                          {labels.goTo}
                          <ArrowRight aria-hidden size={18} strokeWidth={2.2} className="rtl-flip" />
                        </Link>
                      </div>
                      <ul className="mega__links">
                        {item.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} className="mega__link" onClick={closeAll} tabIndex={open ? 0 : -1}>
                              {l.label}
                              {l.todo ? (
                                <span className="todo" title={l.todo}>
                                  {labels.todo}
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={`ms-auto flex items-center gap-1${compact ? "" : " min-[1280px]:ms-0"}`}>
            <div className="relative">
              <button
                type="button"
                className="icon-btn"
                aria-expanded={langOpen}
                aria-controls="lang-popover"
                onClick={() => {
                  setOpenKey(null);
                  setLangOpen((v) => !v);
                }}
              >
                <Languages aria-hidden size={18} />
                <span className="sr-only">{labels.langChoose}</span>
                <span className="uppercase">{locale.split("-")[0]}</span>
              </button>
              <div id="lang-popover" className="popover" data-open={langOpen}>
                <ul className="grid gap-0.5 p-0 m-0 list-none">
                  {locales.map((l) => (
                    <li key={l}>
                      <Link
                        href={pathname}
                        locale={l}
                        lang={htmlLang[l]}
                        hrefLang={htmlLang[l]}
                        className="lang-item"
                        aria-current={l === locale ? "true" : undefined}
                        tabIndex={langOpen ? 0 : -1}
                        onClick={closeAll}
                      >
                        <span>{localeNames[l]}</span>
                        <span aria-hidden className="text-xs uppercase opacity-60">
                          {l}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button type="button" className="icon-btn" aria-label={labels.theme} onClick={toggleTheme}>
              <Sun aria-hidden size={18} className="theme-icon-light" />
              <Moon aria-hidden size={18} className="theme-icon-dark" />
            </button>

            <MotionToggle turnOff={labels.motionOff} turnOn={labels.motionOn} />

            <Link href="/membership/apply" className={`btn btn-gold btn-sm ms-2 hidden${compact ? "" : " min-[1280px]:inline-flex"}`} onClick={closeAll}>
              {labels.join}
            </Link>

            <button
              type="button"
              ref={burgerRef}
              className="icon-btn burger"
              data-compact={compact ? "true" : undefined}
              aria-label={labels.menu}
              aria-expanded={drawer}
              aria-controls="site-drawer"
              onClick={() => {
                closeAll();
                setDrawer(true);
              }}
            >
              <Menu aria-hidden size={22} />
            </button>
          </div>
        </div>

        <div id="site-drawer" ref={drawerRef} className="drawer" data-open={drawer} role="dialog" aria-modal="true" aria-label={labels.menu} inert={!drawer}>
          <div className="flex h-[64px] items-center justify-between">
            <Link href="/" className="site-logo" aria-label={labels.home} onClick={() => setDrawer(false)}>
              <Logo variant="lockup" height={34} label="ALEMBIZ" />
            </Link>
            <button
              type="button"
              ref={closeBtnRef}
              className="icon-btn"
              aria-label={labels.closeMenu}
              onClick={() => {
                setDrawer(false);
                burgerRef.current?.focus();
              }}
            >
              <X aria-hidden size={24} />
            </button>
          </div>
          <div className="mt-4 flex-1">
            {items.map((item) => {
              const open = drawerKey === item.key;
              return (
                <div key={item.key} className="drawer__group">
                  <button
                    type="button"
                    className="drawer__head"
                    aria-expanded={open}
                    aria-controls={`drawer-${item.key}`}
                    onClick={() => setDrawerKey(open ? null : item.key)}
                  >
                    {item.label}
                    <ChevronDown aria-hidden size={22} />
                  </button>
                  <ul id={`drawer-${item.key}`} className="drawer__panel" data-open={open}>
                    <li>
                      <Link href={item.href} onClick={() => setDrawer(false)} style={{ color: "var(--gold-300)", fontWeight: 600 }}>
                        {labels.goTo}
                      </Link>
                    </li>
                    {item.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={() => setDrawer(false)}>
                          {l.label}
                          {l.todo ? (
                            <span className="todo ms-2" title={l.todo}>
                              {labels.todo}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <Link href="/membership/apply" className="btn btn-gold mt-6 w-full" onClick={() => setDrawer(false)}>
            {labels.join}
          </Link>
        </div>
      </div>
    </header>
  );
}
