import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const snap = (page) => page.evaluate(() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y), display: cs.display, visibility: cs.visibility, pointerEvents: cs.pointerEvents }; };
  const sheet = document.getElementById("mcSheet"); const nav = document.getElementById("mcNav");
  return {
    stored: localStorage.getItem("milovi_analytics_consent_v1"),
    sheetOpen: sheet ? sheet.classList.contains("mc-open") : null,
    sheetBox: box(sheet),
    navInert: nav ? nav.hasAttribute("inert") : null,
    moreBtn: box(document.getElementById("mcMoreBtn")),
    privacyRow: box(document.getElementById("mcPrivacyRow")),
    privacyRowLabel: (document.getElementById("mcPrivacyRow")||{textContent:""}).textContent.replace(/\s+/g," ").trim().slice(0,50),
    dialogOpen: Boolean(document.querySelector(".mc-consent-overlay.is-open")),
    dialogTitle: (document.querySelector(".mc-consent-title")||{textContent:""}).textContent.trim().slice(0,60),
  };
});
const out = { anchor: "025b9b2 local _site", viewport: "390x844 mobile DPR2", runs: [] };
for (const route of ["/", "/prigorody/pushkin/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2600);
  const steps = [];
  steps.push({ step: "1 cold, scrollY=0", ...(await snap(page)) });
  await page.locator(".mc-consent-button--deny").click({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);
  steps.push({ step: "2 after choice (deny), scrollY=0", ...(await snap(page)) });
  const moreBefore = await page.locator("#mcMoreBtn").count();
  let clickOk = true;
  try { await page.locator("#mcMoreBtn").click({ timeout: 3000 }); } catch (e) { clickOk = false; }
  await page.waitForTimeout(900);
  steps.push({ step: `3 tried #mcMoreBtn click at scrollY=0 (count=${moreBefore}, clickSucceeded=${clickOk})`, ...(await snap(page)) });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 520); });
  await page.waitForTimeout(1200);
  steps.push({ step: "4 after scroll to 520px (dock reveal threshold)", ...(await snap(page)) });
  let click2 = true;
  try { await page.locator("#mcMoreBtn").click({ timeout: 4000 }); } catch (e) { click2 = false; }
  await page.waitForTimeout(1000);
  steps.push({ step: `5 #mcMoreBtn clicked after reveal (succeeded=${click2})`, ...(await snap(page)) });
  let click3 = true;
  try { await page.locator("#mcPrivacyRow").click({ timeout: 4000 }); } catch (e) { click3 = false; }
  await page.waitForTimeout(1400);
  steps.push({ step: `6 #mcPrivacyRow clicked (succeeded=${click3})`, ...(await snap(page)) });
  out.runs.push({ route, steps });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
