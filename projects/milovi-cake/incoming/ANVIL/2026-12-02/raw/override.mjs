import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const overrides = {
  "none (suppressed control)": "",
  "contain:none": ".hero-photo-bg{contain:none!important}",
  "img willchange/anim off": ".hero-photo-bg img{will-change:auto!important;animation:none!important}",
  "hero transition/opacity off": ".hero{transition:none!important;opacity:1!important}",
  "img opacity/transition off": ".hero-photo-bg img{opacity:1!important;transition:none!important}",
  "photo-bg::after none": ".hero-photo-bg::after{content:none!important}",
  "photo-bg z-index/position reset": ".hero-photo-bg{z-index:auto!important;position:relative!important;inset:auto!important}",
  "hero overflow visible": ".hero{overflow:visible!important}",
  "img position relative": ".hero-photo-bg img{position:relative!important}",
};
const out = [];
for (const [label, css] of Object.entries(overrides)) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((cssText) => {
    try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {}
    window.__lcp = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, cls: typeof e.element?.className === "string" ? e.element.className.slice(0, 25) : null, url: (e.url || "").slice(-32) }); }).observe({ type: "largest-contentful-paint", buffered: true });
    if (cssText) document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = cssText; document.head.appendChild(s); });
  }, css);
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const lcp = await page.evaluate(() => window.__lcp);
  const imgCand = lcp.filter(e => e.tag === "IMG");
  out.push({ label, imgCandidates: imgCand, tags: lcp.map(e => e.tag) });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
