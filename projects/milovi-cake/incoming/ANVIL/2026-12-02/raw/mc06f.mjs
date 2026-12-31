import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2", part6: "is overscroll-behavior-y:none the proximate wheel blocker? and why does / differ from /prigorody/" };
const runs = [];
for (const route of ["/prigorody/", "/", "/prigorody/gatchina/", "/svadebnye-torty/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);
  const rec = { route };
  rec.classes = await page.evaluate(() => ({ html: document.documentElement.className, body: document.body.className, mainJs: typeof window.lockBody, hasMcMobileApp: document.documentElement.classList.contains("mc-mobile-app") }));
  const W = async (x, y) => { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250); const b = await page.evaluate(() => Math.round(window.scrollY)); await page.mouse.move(x, y); await page.mouse.wheel(0, 500); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };
  rec.w0_baselineOverlay = await W(195, 187);
  rec.w1_bodyOverscrollAuto = await page.evaluate(() => { document.body.style.overscrollBehaviorY = "auto"; return true; }).then(() => W(195, 187));
  rec.w2_htmlOverscrollAutoToo = await page.evaluate(() => { document.documentElement.style.overscrollBehaviorY = "auto"; return true; }).then(() => W(195, 187));
  rec.w3_bothAutoOverlayPEoff = await page.evaluate(() => { const o = document.querySelector(".mc-consent-overlay"); if (o) o.style.pointerEvents = "none"; return true; }).then(() => W(195, 187));
  // restore all, then test overlay PE off with shipped overscroll
  await page.evaluate(() => { document.body.style.overscrollBehaviorY = ""; document.documentElement.style.overscrollBehaviorY = ""; const o = document.querySelector(".mc-consent-overlay"); if (o) o.style.pointerEvents = ""; });
  await page.waitForTimeout(300);
  rec.w4_shippedAgain = await W(195, 187);
  rec.pageDownShipped = await (async () => { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250); const b = await page.evaluate(() => Math.round(window.scrollY)); await page.keyboard.press("PageDown"); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; })();
  rec.state = await page.evaluate(() => ({ htmlOv: getComputedStyle(document.documentElement).overflowX + "/" + getComputedStyle(document.documentElement).overflowY, overscrollHtml: getComputedStyle(document.documentElement).overscrollBehaviorY, overscrollBody: getComputedStyle(document.body).overscrollBehaviorY, bodyOvY: getComputedStyle(document.body).overflowY, scrollRange: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight }));
  runs.push(rec); await ctx.close();
}
out.runs = runs;
await browser.close();
console.log(JSON.stringify(out, null, 1));
