import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const variants = {
  "X1 remove everything after .hero": `document.querySelector('.hero').nextElementSibling && [...document.querySelector('.hero').parentElement.children].forEach(el=>{if(el!==document.querySelector('.hero'))el.remove()}); document.querySelectorAll('body > *:not(main)').forEach(el=>el.remove());`,
  "X2 remove .hero-content only": `document.querySelector('.hero-content')?.remove();`,
  "X3 remove hero orbs": `document.querySelectorAll('.hero-orb-1,.hero-orb-2,.hero-orb-3,.hero-orb').forEach(el=>el.remove());`,
  "X4 remove header+dock+progress": `document.querySelectorAll('.site-header,#scroll-progress,#mcNav,.mc-nav,.dock,#mcDock,.mc-dock,footer').forEach(el=>el.remove());`,
};
const out = [];
for (const [label, js] of Object.entries(variants)) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((jsText) => {
    try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {}
    window.__lcp = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, url: (e.url || "").slice(-26) }); }).observe({ type: "largest-contentful-paint", buffered: true });
    document.addEventListener("DOMContentLoaded", () => { try { eval(jsText); } catch (e) { window.__err = String(e); } });
  }, js);
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const lcp = await page.evaluate(() => window.__lcp);
  out.push({ label, err: await page.evaluate(() => window.__err || null), imgCand: lcp.filter(e => e.tag === "IMG").map(e => [e.size, e.url]), tags: lcp.map(e => e.tag) });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
