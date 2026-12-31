import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const pages = ["/", "/gallery/", "/svadebnye-torty/", "/prigorody/gatchina/", "/meringue-roll/"];
const usedUnion = {}; const totals = {};
for (const p of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.coverage.startCSSCoverage();
  await page.goto("http://localhost:8080" + p, { waitUntil: "load" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1500);
  const cov = await page.coverage.stopCSSCoverage();
  for (const e of cov) {
    const m = e.url.match(/\/css\/[a-z0-9-]+\.css/); if (!m) continue;
    const key = m[0];
    totals[key] = Math.max(totals[key] || 0, e.text.length);
    const used = e.ranges.reduce((s, r) => s + (r.end - r.start), 0);
    usedUnion[key] = Math.max(usedUnion[key] || 0, used);
  }
  await ctx.close();
}
const rows = Object.keys(totals).sort().map(k => ({ sheet: k, totalKB: +(totals[k]/1024).toFixed(1), usedUnionKB: +(usedUnion[k]/1024).toFixed(1), unusedKB: +((totals[k]-usedUnion[k])/1024).toFixed(1), usedPct: +(100*usedUnion[k]/totals[k]).toFixed(1) }));
console.log(JSON.stringify({ pages, rows, totalsKB: rows.reduce((s,r)=>s+r.totalKB,0), unusedKB: rows.reduce((s,r)=>s+r.unusedKB,0) }, null, 1));
await browser.close();
