// Lighthouse scores for one or more URLs: node scripts/lighthouse.mjs [--desktop] <url> [url...]
// Mobile is the default form factor (TZ 8.1: Performance >= 90 on key templates).
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const args = process.argv.slice(2);
const desktop = args.includes("--desktop");
const urls = args.filter((a) => !a.startsWith("--"));
const chromePath = process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: ["--headless=new", "--no-sandbox", "--disable-features=Glic"] });
try {
  for (const url of urls) {
    const config = desktop ? (await import("lighthouse/core/config/desktop-config.js")).default : undefined;
    const { lhr } = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error" }, config);
    const s = Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, Math.round(c.score * 100)]));
    const a = lhr.audits;
    console.log(
      `${url} [${desktop ? "desktop" : "mobile"}] perf ${s.performance} a11y ${s.accessibility} bp ${s["best-practices"]} seo ${s.seo}` +
        ` | LCP ${a["largest-contentful-paint"].displayValue} TBT ${a["total-blocking-time"].displayValue} CLS ${a["cumulative-layout-shift"].displayValue}`,
    );
    const failed = Object.values(lhr.categories)
      .flatMap((c) => c.auditRefs.map((r) => a[r.id]))
      .filter((x) => x && x.score !== null && x.score < 0.9 && x.scoreDisplayMode === "binary");
    for (const f of failed) console.log(`   fail: ${f.id} — ${f.title}`);
    const lcpEl = a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node;
    if (lcpEl) console.log(`   LCP element: ${lcpEl.selector} ${lcpEl.snippet?.slice(0, 120)}`);
  }
} finally {
  await chrome.kill();
}
