import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2", part7: "ANVIL fix variant: keep the body class (nav rule depends on it) and ALSO put it on <html> with html.mc-consent-open{overflow:hidden}" };
const runs = [];
for (const route of ["/svadebnye-torty/", "/", "/prigorody/", "/gallery/", "/bento-torty/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);
  const rec = { route };
  const W = async () => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.mouse.move(195, 187); await page.mouse.wheel(0, 500); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };
  const PD = async () => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.keyboard.press("PageDown"); await page.waitForTimeout(400); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };
  const SB = async () => await page.evaluate(() => { const b = Math.round(window.scrollY); window.scrollBy(0, 500); void document.body.offsetHeight; return Math.round(window.scrollY) - b; });
  const reset = async (y) => { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(300); return page.evaluate(() => Math.round(window.scrollY)); };

  rec.shipped = { htmlOv: await page.evaluate(() => getComputedStyle(document.documentElement).overflowX + "/" + getComputedStyle(document.documentElement).overflowY) };
  rec.shipped.wheel = await (async () => { await reset(0); return W(); })();
  rec.shipped.pageDown = await (async () => { await reset(0); return PD(); })();
  rec.shipped.scrollBy = await (async () => { await reset(0); return SB(); })();

  // ---- ANVIL variant: class on BOTH body and html + html rule, in both delivery paths ----
  const y0 = await reset(620);
  rec.variant = await page.evaluate(() => {
    const s = document.createElement("style"); s.id = "anvil-html-lock";
    s.textContent = "html.mc-consent-open{overflow:hidden}";
    document.head.appendChild(s);
    document.documentElement.classList.add("mc-consent-open");
    void document.documentElement.offsetHeight;
    return { scrollYImmediately: Math.round(window.scrollY), htmlOv: getComputedStyle(document.documentElement).overflowX + "/" + getComputedStyle(document.documentElement).overflowY,
             docHeight: document.documentElement.scrollHeight, bodyPos: getComputedStyle(document.body).position };
  });
  rec.variant.y0 = y0;
  rec.variant.wheel = await (async () => { await reset(y0); return W(); })();
  rec.variant.pageDown = await (async () => { await reset(y0); return PD(); })();
  rec.variant.scrollBy = await (async () => { await reset(y0); return SB(); })();
  // does scrollTo still move it? (a lock that only blocks user input but not script is what CALIPER's variant does too)
  rec.variant.scrollToWorks = await page.evaluate((y) => { window.scrollTo(0, y); void document.body.offsetHeight; return Math.round(window.scrollY); }, y0);
  // nav still hidden by the body rule? (needs the class to stay on body)
  rec.variant.nav = await page.evaluate(() => { const n = document.getElementById("mcNav") || document.querySelector(".mc-nav"); if (!n) return "no nav"; const r = n.getBoundingClientRect(); return { transform: getComputedStyle(n).transform, pe: getComputedStyle(n).pointerEvents, inViewport: r.top < window.innerHeight && r.bottom > 0, bodyHasClass: document.body.classList.contains("mc-consent-open") }; });
  // teardown: does the position survive?
  rec.variant.afterRemove = await page.evaluate(() => { document.documentElement.classList.remove("mc-consent-open"); const s = document.getElementById("anvil-html-lock"); if (s) s.remove(); void document.documentElement.offsetHeight; return { scrollY: Math.round(window.scrollY), docHeight: document.documentElement.scrollHeight }; });
  rec.variant.positionPreserved = rec.variant.afterRemove.scrollY === y0;
  runs.push(rec); await ctx.close();
}
out.runs = runs;
await browser.close();
console.log(JSON.stringify(out, null, 1));
