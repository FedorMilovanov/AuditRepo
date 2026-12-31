import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const routes = ["/", "/prigorody/gatchina/", "/prigorody/murino/"];
const out = [];
for (const r of routes) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("http://localhost:8080" + r, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(() => document.querySelector("#catalog")?.scrollIntoView());
  await page.waitForTimeout(2500);
  const res = await page.evaluate(() => {
    const card = document.querySelector('#card-5') || [...document.querySelectorAll('[id^="card-"]')].find(c => c.querySelector('#name-5') || c.innerHTML.includes('Павлова'));
    if (!card) return { found: false };
    const imgs = [...card.querySelectorAll("img")].map(i => ({ alt: i.getAttribute("alt"), attrs: [...i.attributes].map(a => a.name) }));
    const btns = [...card.querySelectorAll("button.slide-btn")].map(b => ({ aria: b.getAttribute("aria-label"), attrs: [...b.attributes].map(a => a.name) }));
    const h3 = card.querySelector("h3")?.textContent || null;
    const stray = [...card.querySelectorAll("*")].flatMap(el => [...el.attributes].map(a => a.name)).filter(n => n.includes("Павлова"));
    return { found: true, h3, imgs, btns, strayAttrNames: [...new Set(stray)] };
  });
  out.push({ route: r, ...res });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
