import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
await page.addInitScript(() => {
  window.__trace = [];
  const sample = () => {
    const f = document.getElementById("gxFilters"); const g = document.getElementById("galleryGrid");
    if (f && g) window.__trace.push({ t: Math.round(performance.now()), fh: Math.round(f.getBoundingClientRect().height), gy: Math.round(g.getBoundingClientRect().top) });
    if (performance.now() < 4000) requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
});
await page.goto("https://127.0.0.1:4300/gallery/", { waitUntil: "load" });
await page.waitForTimeout(4500);
const tr = await page.evaluate(() => window.__trace);
const first = tr[0], last = tr[tr.length-1];
const jump = tr.find((x,i) => i>0 && Math.abs(x.gy - tr[i-1].gy) > 20);
console.log(JSON.stringify({ first, last, jumpAt: jump, samples: tr.length, fhStart: tr.find(x=>x.fh>0) }, null, 1));
await browser.close();
