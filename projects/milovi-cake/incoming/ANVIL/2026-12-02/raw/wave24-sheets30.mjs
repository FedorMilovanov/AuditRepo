/* ANVIL wave 24 probe 2 — the stylesheet census, extended from 4 routes to all 30.
   Wave 17's CSSOM/duplicate-sheet census covered 4 routes and found the same file linked twice on
   some of them (fonts-italic.css), which inflates rule counts and makes "unused bytes" per-sheet
   figures ambiguous. This probe censuses, per route and from the LIVE CSSOM: every stylesheet's
   href and rule count, which hrefs appear more than once, how many rules are inaccessible, and the
   markup's own <link rel="stylesheet"> tag count - so a duplicate link can be told from a duplicate
   CSSOM entry, and the wave-5/6/11 coverage denominators get a population-wide check.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-sheets30.mjs          */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-sheets30.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const W22 = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url)));
const ROUTES = W22.rows.map((r) => r.path);

const CENSUS = `(() => {
  const sheets = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    const sh = document.styleSheets[i];
    let rules = -1, err = null;
    try { rules = sh.cssRules.length; } catch (e) { err = String(e).slice(0, 60); }
    sheets.push({ order: i, href: sh.href ? sh.href.replace(/^https?:\\/\\/[^/]+/, "") : null,
      inline: !sh.href, owner: sh.ownerNode && sh.ownerNode.id ? sh.ownerNode.id : null,
      rules, error: err, disabled: sh.disabled });
  }
  const links = [].slice.call(document.querySelectorAll('link[rel="stylesheet"]'))
    .map((l) => l.getAttribute("href"));
  const counts = {};
  sheets.forEach((s) => { if (s.href) counts[s.href.split("?")[0]] = (counts[s.href.split("?")[0]] || 0) + 1; });
  const linkCounts = {};
  links.forEach((h) => { const k = (h || "").split("?")[0]; linkCounts[k] = (linkCounts[k] || 0) + 1; });
  return { sheets, links, duplicateSheets: Object.keys(counts).filter((k) => counts[k] > 1)
      .map((k) => ({ href: k, cssom: counts[k], links: linkCounts[k] || 0 })),
    totalRules: sheets.reduce((a, s) => a + (s.rules > 0 ? s.rules : 0), 0),
    inaccessible: sheets.filter((s) => s.error).length };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-sheets30.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString() }, rows: [] };
for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  await ctx.addInitScript(`(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","granted");}catch(e){}})()`);
  const page = await ctx.newPage();
  let err = null;
  try {
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForTimeout(900);
    const c = await page.evaluate(CENSUS);
    R.rows.push(Object.assign({ route }, c));
  } catch (e) { err = String(e).slice(0, 120); R.rows.push({ route, error: err }); }
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
const dup = R.rows.filter((r) => r.duplicateSheets && r.duplicateSheets.length);
console.log("wrote", OUT, "| rows:", R.rows.length, "| routes with duplicate sheets:", dup.length,
  "|", dup.map((d) => d.route + ":" + d.duplicateSheets.map((x) => x.href.split("/").pop() + "x" + x.cssom).join(",")).join(" "));
