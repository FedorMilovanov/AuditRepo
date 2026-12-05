import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
async function run(label, blockPatterns) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, cls: typeof e.element?.className === "string" ? e.element.className.slice(0,25) : null }); }).observe({ type: "largest-contentful-paint", buffered: true }); });
  if (blockPatterns.length) await page.route("**/*", route => { const u = route.request().url(); if (blockPatterns.some(p => u.includes(p)) && !u.includes("lcp")) return route.abort(); return route.continue(); });
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(4000);
  const lcp = await page.evaluate(() => window.__lcp);
  const heroCls = await page.evaluate(() => document.querySelector(".hero")?.className);
  await ctx.close();
  return { label, lcp, heroCls };
}
console.log(JSON.stringify([
  await run("D-block-all-site-js", ["/js/main.js", "/js/nav.js", "/js/mc-2026.js", "/js/v20-faq-fix.js", "/js/consent-analytics.js"]),
  await run("E-block-main.js-only", ["/js/main.js"]),
  await run("F-block-nav.js-only", ["/js/nav.js"]),
], null, 1));
await browser.close();
