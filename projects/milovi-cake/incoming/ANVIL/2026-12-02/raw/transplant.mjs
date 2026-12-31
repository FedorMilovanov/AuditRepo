import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const variants = {
  "T1 plain img top of body": `const i=document.createElement('img');i.src='/img/head_desktop.avif';i.width=800;i.height=500;i.style.cssText='position:static;display:block;width:800px;height:500px';document.body.prepend(i);`,
  "T2 img inside existing .hero-photo-bg": `const i=document.createElement('img');i.src='/img/head_desktop.avif';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';document.querySelector('.hero-photo-bg').appendChild(i);`,
  "T3 img inside .hero, outside photo-bg": `const i=document.createElement('img');i.src='/img/head_desktop.avif';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0';document.querySelector('.hero').appendChild(i);`,
  "T4 clone of original img at top of body": `const o=document.querySelector('.hero-photo-bg img');const c=o.cloneNode(false);c.style.cssText='position:static;display:block;width:800px;height:500px';document.body.prepend(c);`,
  "T5 original img moved to top of body": `const o=document.querySelector('.hero-photo-bg img');o.style.cssText='position:static;display:block;width:800px;height:500px';document.body.prepend(o);`,
  "T6 original in place, container styles stripped": `const b=document.querySelector('.hero-photo-bg');b.style.cssText='position:absolute;inset:0;overflow:visible;contain:none;z-index:auto';const o=b.querySelector('img');o.style.cssText='width:100%;height:100%;object-fit:cover;display:block';`,
};
const out = [];
for (const [label, js] of Object.entries(variants)) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((jsText) => {
    try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {}
    window.__lcp = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element?.tagName, url: (e.url || "").slice(-28) }); }).observe({ type: "largest-contentful-paint", buffered: true });
    document.addEventListener("DOMContentLoaded", () => { try { eval(jsText); } catch (e) { window.__err = String(e); } });
  }, js);
  await page.goto("http://localhost:8080/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const lcp = await page.evaluate(() => window.__lcp);
  const err = await page.evaluate(() => window.__err || null);
  out.push({ label, err, imgCand: lcp.filter(e => e.tag === "IMG").map(e => [e.size, e.url]), tags: lcp.map(e => e.tag) });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
