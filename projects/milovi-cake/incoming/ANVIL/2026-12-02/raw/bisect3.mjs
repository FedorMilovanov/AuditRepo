import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
async function run(label, blockCss) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, cls: typeof e.element?.className === "string" ? e.element.className.slice(0,25) : null }); }).observe({ type: "largest-contentful-paint", buffered: true }); });
  await page.route("**/*", route => { const u = route.request().url(); if (u.includes("/js/") && u.includes(".js")) return route.abort(); if (blockCss.some(p => u.includes(p))) return route.abort(); return route.continue(); });
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const lcp = await page.evaluate(() => window.__lcp);
  const img = await page.evaluate(() => { const i = document.querySelector(".hero-photo-bg img"); const s = getComputedStyle(i); return { op: s.opacity, vis: s.visibility, disp: s.display, nw: i.naturalWidth }; });
  await ctx.close();
  return { label, hasImgCandidate: lcp.some(e => e.tag === "IMG"), lcpTags: lcp.map(e => e.tag + ":" + e.size), img };
}
console.log(JSON.stringify([
  await run("G-no-style.css", ["css/style.css?"]),
  await run("H-no-final-fixes.css", ["/css/final-fixes.css"]),
  await run("I-no-fix-layers", ["/css/mc-2026.css", "/css/premium-overrides.css", "/css/v20-dark-and-fixes.css", "/css/v20-fixes.css", "/css/final-fixes.css"]),
  await run("J-no-mc2026-premium", ["/css/mc-2026.css", "/css/premium-overrides.css"]),
  await run("K-no-dark-v20fixes", ["/css/v20-dark-and-fixes.css", "/css/v20-fixes.css"]),
], null, 1));
await browser.close();
