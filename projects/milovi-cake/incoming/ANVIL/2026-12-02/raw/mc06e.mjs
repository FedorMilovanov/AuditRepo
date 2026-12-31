import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2", part5: "the third state: /prigorody/ blocks wheel but not PageDown - is the consent class the cause?" };
const res = [];
for (const route of ["/prigorody/", "/", "/svadebnye-torty/", "/gallery/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);
  const rec = { route };
  const S = () => page.evaluate(() => ({ scrollY: Math.round(window.scrollY), htmlOv: getComputedStyle(document.documentElement).overflowX + "/" + getComputedStyle(document.documentElement).overflowY,
    htmlOverscrollY: getComputedStyle(document.documentElement).overscrollBehaviorY, bodyOverscrollY: getComputedStyle(document.body).overscrollBehaviorY,
    htmlTouchAction: getComputedStyle(document.documentElement).touchAction, bodyOvY: getComputedStyle(document.body).overflowY, bodyPos: getComputedStyle(document.body).position,
    bodyClass: document.body.className, docH: document.documentElement.scrollHeight,
    scrollRange: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, smooth: getComputedStyle(document.documentElement).scrollBehavior }));
  const W = async (x, y) => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.mouse.move(x, y); await page.mouse.wheel(0, 500); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };
  const PD = async () => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.keyboard.press("PageDown"); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };
  const SB = async () => await page.evaluate(() => { const b = Math.round(window.scrollY); window.scrollBy(0, 500); void document.body.offsetHeight; return Math.round(window.scrollY) - b; });
  rec.openState = await S();
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  rec.step1_wheelWithClass = await W(195, 187);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
  rec.step2_pageDownWithClass = await PD();
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
  rec.step3_scrollByWithClass = await SB();
  // now remove the class and retest all three
  await page.evaluate(() => { document.body.classList.remove("mc-consent-open"); window.scrollTo(0, 0); }); await page.waitForTimeout(400);
  rec.noClassState = await S();
  rec.step4_wheelNoClass = await W(195, 187);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
  rec.step5_pageDownNoClass = await PD();
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
  rec.step6_scrollByNoClass = await SB();
  // overlay pointer-events off + class removed => isolates the overlay as the blocker
  await page.evaluate(() => { const o = document.querySelector(".mc-consent-overlay"); if (o) o.style.pointerEvents = "none"; window.scrollTo(0, 0); }); await page.waitForTimeout(300);
  rec.step7_wheelNoClassOverlayPEoff = await W(195, 187);
  // and overlay pointer-events off WITH the class restored
  await page.evaluate(() => { document.body.classList.add("mc-consent-open"); window.scrollTo(0, 0); }); await page.waitForTimeout(300);
  rec.step8_wheelWithClassOverlayPEoff = await W(195, 187);
  res.push(rec); await ctx.close();
}
out.runs = res;
await browser.close();
console.log(JSON.stringify(out, null, 1));
