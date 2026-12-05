import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const variants = {
  "Z1 hero z-index auto": ".hero{z-index:auto!important}",
  "Z2 hero+bg z auto": ".hero{z-index:auto!important}.hero-photo-bg{z-index:auto!important}",
  "Z3 both overflow visible": ".hero{overflow:visible!important}.hero-photo-bg{overflow:visible!important}",
  "Z4 combo z+overflow+contain": ".hero{z-index:auto!important;overflow:visible!important}.hero-photo-bg{z-index:auto!important;overflow:visible!important;contain:none!important}",
  "Z5 hero isolation+transform reset": ".hero{isolation:auto!important;transform:none!important;filter:none!important}.hero-photo-bg{transform:none!important;filter:none!important}",
};
const out = [];
for (const [label, css] of Object.entries(variants)) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((cssText) => {
    try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {}
    window.__lcp = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, url: (e.url || "").slice(-26) }); }).observe({ type: "largest-contentful-paint", buffered: true });
    document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = cssText; document.head.appendChild(s); });
  }, css);
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(3000);
  const lcp = await page.evaluate(() => window.__lcp);
  out.push({ label, imgCand: lcp.filter(e => e.tag === "IMG").map(e => [e.size, e.url]), tags: lcp.map(e => e.tag) });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
