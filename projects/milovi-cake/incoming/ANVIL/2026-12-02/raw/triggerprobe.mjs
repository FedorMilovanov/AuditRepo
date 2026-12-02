import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const routes = ["/", "/prigorody/pushkin/", "/gallery/", "/bento-torty/"];
const out = { anchor: "025b9b2 local _site", question: "which «Конфиденциальность» control exists where, and does it reopen the dialog", runs: [] };
const snap = (page) => page.evaluate(() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y), display: cs.display, visibility: cs.visibility, opacity: cs.opacity }; };
  const row = document.getElementById("mcPrivacyRow");
  return {
    stored: localStorage.getItem("milovi_analytics_consent_v1"),
    hasMcNav: Boolean(document.getElementById("mcNav")),
    hasMcSheet: Boolean(document.getElementById("mcSheet")),
    isMobileAppClass: document.documentElement.classList.contains("mc-mobile-app"),
    mcPrivacyRow: box(row),
    mcPrivacyRowLabel: row ? row.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : null,
    consentTriggers: document.querySelectorAll(".mc-consent-trigger").length,
    consentTriggerBox: box(document.querySelector(".mc-consent-trigger")),
    footerPolicyLink: Boolean(document.querySelector(".mc-footer-policy-link")),
    dialogOpen: Boolean(document.querySelector(".mc-consent-overlay.is-open")),
    dialogPresent: Boolean(document.querySelector(".mc-consent-overlay")),
  };
});
for (const route of routes) {
  for (const vp of [{ w: 390, h: 844, mobile: true, tag: "390x844 mobile" }, { w: 1440, h: 900, mobile: false, tag: "1440x900 desktop" }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.mobile ? 2 : 1, isMobile: vp.mobile, hasTouch: vp.mobile });
    const page = await ctx.newPage();
    await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2600);
    const cold = await snap(page);
    // make a choice (deny) so we measure the post-choice control
    await page.locator(".mc-consent-button--deny").click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1400);
    const afterChoice = await snap(page);
    // try the recovery path appropriate to this viewport
    let recovery = null;
    if (vp.mobile && afterChoice.hasMcSheet) {
      const tab = page.locator('#mcNav [data-section="more"], #mcNav .mc-tab--more, #mcNav [aria-label*="Ещё"]').first();
      await tab.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(900);
      const opened = await snap(page);
      let clicked = false;
      if (opened.mcPrivacyRow) { await page.locator("#mcPrivacyRow").click({ timeout: 4000 }).catch(() => {}); clicked = true; await page.waitForTimeout(1200); }
      recovery = { sheetTabClicked: await tab.count() > 0, rowAfterSheetOpen: opened.mcPrivacyRow, rowClicked: clicked, dialogOpenAfterRowClick: (await snap(page)).dialogOpen };
    } else {
      const t = page.locator(".mc-consent-trigger").first();
      const n = await t.count();
      if (n) { await t.click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1200); }
      recovery = { triggerCount: n, dialogOpenAfterTriggerClick: (await snap(page)).dialogOpen };
    }
    out.runs.push({ route, viewport: vp.tag, cold, afterChoice, recovery });
    await ctx.close();
  }
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
