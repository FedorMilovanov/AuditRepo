import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const base = ".wrap{position:relative;height:900px}.bg{position:absolute;inset:0;overflow:hidden}.bg img,.wrap>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}h1{font-size:40px;position:relative;z-index:2}";
const variants = {
  "W1 base": "",
  "W2 +overflow hidden": ".wrap{overflow:hidden}",
  "W3 +flex center": ".wrap{display:flex;align-items:center}",
  "W4 +transition opacity": ".wrap{transition:opacity .25s ease}",
  "W5 +padding": ".wrap{padding:100px 60px 80px}",
  "W6 +min-height 100vh": ".wrap{min-height:100vh;height:auto}",
  "W7 all": ".wrap{overflow:hidden;display:flex;align-items:center;transition:opacity .25s ease;padding:100px 60px 80px;min-height:100vh;height:auto}",
};
const out = [];
for (const [label, extra] of Object.entries(variants)) {
  const html = `<style>${base}${extra}</style><div class="wrap"><div class="bg"><img src="/img.png" width="1440" height="960"></div><h1>Heading text</h1></div>`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName }); }).observe({ type: "largest-contentful-paint", buffered: true }); });
  await page.route("**/img.png", r => r.fulfill({ path: "/tmp/mc/img/head_desktop.webp", contentType: "image/webp" }));
  await page.route("**/w.html", r => r.fulfill({ body: html, contentType: "text/html" }));
  await page.goto("http://localhost:9/w.html", { waitUntil: "load" });
  await page.waitForTimeout(2000);
  const lcp = await page.evaluate(() => window.__lcp);
  out.push({ label, hasImg: lcp.some(e => e.tag === "IMG"), tags: lcp.map(e => e.tag + ":" + e.size) });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
