import type { Metadata, Viewport } from "next";
import { Inter, Montserrat, Playfair_Display } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { htmlLang, rtlLocales, routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { TranslationNotice } from "@/components/ui/TranslationNotice";
import "../globals.css";

// Cyrillic-ext carries the Kazakh letters (Ғ Қ Ң Ү Һ), latin-ext carries ń from the club motto.
const montserrat = Montserrat({ subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-montserrat", display: "swap" });
const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-inter", display: "swap" });
// Only the President quote (far below the fold) uses Playfair, so it is not preloaded: the file is fetched when that section is first rendered.
const playfair = Playfair_Display({ subsets: ["latin", "cyrillic"], style: ["italic"], variable: "--font-playfair", display: "swap", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    metadataBase: new URL(siteUrl),
    applicationName: "ALEMBIZ",
    title: { default: t("title"), template: "%s · ALEMBIZ" },
    description: t("description"),
    openGraph: { siteName: "ALEMBIZ", type: "website", title: t("title"), description: t("description"), locale: t("ogLocale") },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
  };
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F4EC" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1430" },
  ],
};

// Runs before paint: stored choice first, then the system preference. Prevents a light flash in dark mode.
const themeScript = `(function(){try{var s=localStorage.getItem('alembiz-theme');var d=s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}try{if(localStorage.getItem('alembiz-motion')==='off')document.documentElement.dataset.motion='off'}catch(e){}})()`;

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const common = await getTranslations("common");
  const notices = await getTranslations("notices");
  const meta = await getTranslations("meta");
  const complete = ((await getMessages()) as { meta?: { complete?: boolean } }).meta?.complete === true;

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ALEMBIZ",
    url: siteUrl,
    logo: `${siteUrl}/brand/logo-mark.svg`,
    description: meta("description"),
    foundingLocation: { "@type": "Country", name: "Kazakhstan" },
    areaServed: "Worldwide",
  };

  return (
    <html
      lang={htmlLang[locale]}
      dir={rtlLocales.includes(locale) ? "rtl" : "ltr"}
      className={`${montserrat.variable} ${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {common("skip")}
        </a>
        <NextIntlClientProvider locale={locale} messages={{}}>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          {!complete && <TranslationNotice text={notices("translationPending")} dismiss={notices("dismiss")} />}
          <RevealObserver />
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
