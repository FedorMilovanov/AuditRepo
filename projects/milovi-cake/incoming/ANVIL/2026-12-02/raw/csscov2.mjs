import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const routes = ["/", "/gallery/", "/svadebnye-torty/", "/meringue-roll/", "/prigorody/gatchina/", "/zakazat-tort-spb/", "/otzyvy/", "/dostavka-i-oplata/"];
const states = [
  { id: "mob-light", width: 390, height: 844, mobile: true, theme: "light" },
  { id: "desk-light", width: 1440, height: 900, mobile: false, theme: "light" },
  { id: "mob-dark", width: 390, height: 844, mobile: true, theme: "dark" },
  { id: "desk-dark", width: 1440, height: 900, mobile: false, theme: "dark" },
];
const usedUnion = {}; const totals = {};
for (const st of states) for (const r of routes) {
  const ctx = await browser.newContext({ viewport: { width: st.width, height: st.height }, isMobile: st.mobile, hasTouch: st.mobile });
  const page = await ctx.newPage();
  await page.addInitScript((theme) => { try { localStorage.setItem("mc_theme", theme); localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} }, st.theme);
  await page.coverage.startCSSCoverage();
  await page.goto("http://localhost:8080" + r, { waitUntil: "load", timeout: 45000 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(900);
  const cov = await page.coverage.stopCSSCoverage();
  for (const e of cov) {
    const m = e.url.match(/\/css\/[a-z0-9/-]+\.css/); if (!m) continue;
    totals[m[0]] = Math.max(totals[m[0]] || 0, e.text.length);
    usedUnion[m[0]] = Math.max(usedUnion[m[0]] || 0, e.ranges.reduce((s, x) => s + (x.end - x.start), 0));
  }
  await ctx.close();
}
const rows = Object.keys(totals).sort().map(k => ({ sheet: k, totalKB: +(totals[k]/1024).toFixed(1), usedKB: +(usedUnion[k]/1024).toFixed(1), unusedKB: +((totals[k]-usedUnion[k])/1024).toFixed(1), usedPct: +(100*(usedUnion[k]||0)/totals[k]).toFixed(1) }));
console.log(JSON.stringify({ states: states.map(s=>s.id), routes, rows, totalsKB: +rows.reduce((s,r)=>s+r.totalKB,0).toFixed(1), unusedKB: +rows.reduce((s,r)=>s+r.unusedKB,0).toFixed(1) }, null, 1));
await browser.close();
