import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
async function run(label, port, jsOn) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: jsOn });
  const page = await ctx.newPage();
  if (jsOn) await page.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} });
  await page.addInitScript(() => { window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, cls: typeof e.element?.className === "string" ? e.element.className.slice(0,25) : null, url: (e.url || "").slice(-30) }); }).observe({ type: "largest-contentful-paint", buffered: true }); });
  await page.goto("http://localhost:" + port + "/", { waitUntil: "load" });
  await page.waitForTimeout(4000);
  const lcp = await page.evaluate(() => window.__lcp).catch(() => null);
  await ctx.close();
  return { label, jsOn, lcp };
}
console.log(JSON.stringify([
  await run("A-control-js-on-picture", 8080, true),
  await run("B-js-off-picture", 8080, false),
  await run("C-js-on-plain-img", 8082, true),
], null, 1));
await browser.close();
