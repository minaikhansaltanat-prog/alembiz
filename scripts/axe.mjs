// Usage: node scripts/axe.mjs <url> [--dark] [--w=1280] [--h=800]
// Runs axe-core (WCAG 2.2 AA rule tags) in headless Chrome and prints the violations.
import { createRequire } from "node:module";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core");
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const args = process.argv.slice(2);
const flag = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split("=")[1] ?? d;
const url = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000/ru";
const dark = args.includes("--dark");
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: Number(flag("w", 1280)), height: Number(flag("h", 800)) });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  // reveal everything so hidden-by-animation content is audited too
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in")));
  await new Promise((r) => setTimeout(r, 1500));
  await page.evaluate(axeSource);
  const result = await page.evaluate(() =>
    // eslint-disable-next-line no-undef
    axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } }),
  );
  console.log(`${url} ${dark ? "(dark)" : "(light)"}: ${result.violations.length} violations, ${result.passes.length} rules passed, ${result.incomplete.length} need review`);
  for (const v of result.violations) {
    console.log(`\n[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    for (const n of v.nodes.slice(0, 4)) console.log(`   ${n.target.join(" ")}  ${n.html.slice(0, 110).replace(/\s+/g, " ")}`);
  }
  for (const v of result.incomplete.filter((x) => x.id === "color-contrast")) {
    console.log(`\n[needs review] ${v.id}: ${v.nodes.length} nodes`);
    for (const n of v.nodes.slice(0, 5)) console.log(`   ${n.target.join(" ")}  ${(n.any[0]?.message ?? "").slice(0, 110)}`);
  }
} finally {
  await browser.close();
}
