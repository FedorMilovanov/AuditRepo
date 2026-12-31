import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1","denied"); } catch {} });
await page.route(/(?:wa\.me|whatsapp\.com|googletagmanager\.com|google-analytics\.com|mc\.yandex\.ru)/, r => r.abort());
await page.goto("http://localhost:8080/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(2500);
const snap = () => page.evaluate(() => {
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y),
             display: cs.display, visibility: cs.visibility, opacity: cs.opacity, pointerEvents: cs.pointerEvents }; };
  const nav = document.getElementById("mcNav");
  const burger = document.getElementById("mobileMenu") || document.querySelector(".mobile-menu");
  const burgerLinks = burger ? [...burger.querySelectorAll("a,button")] : [];
  const cartCallers = [...document.querySelectorAll("[onclick*='openCart']")].map(e => e.id || e.className);
  return {
    scrollY: Math.round(window.scrollY),
    innerH: window.innerHeight,
    headerNav: rect(document.querySelector(".header-nav")),
    cartBtn: rect(document.getElementById("cartBtn")),
    burgerBtn: rect(document.getElementById("burgerBtn")),
    bodyVeiled: document.body.classList.contains("mc-nav-veiled"),
    mcNav: rect(nav),
    mcNavInert: nav ? nav.hasAttribute("inert") : null,
    mcNavAriaHidden: nav ? nav.getAttribute("aria-hidden") : null,
    mcBtnOrder: rect(document.querySelector("#mcNav .mc-btn--order")),
    mcBtnOrderLabel: (document.querySelector("#mcNav .mc-btn--order")||{}).getAttribute ? document.querySelector("#mcNav .mc-btn--order").getAttribute("aria-label") : null,
    burgerItemCount: burgerLinks.length,
    burgerCartEntries: burgerLinks.filter(a => /openCart|корзин/i.test((a.getAttribute("onclick")||"") + " " + (a.textContent||"") + " " + (a.getAttribute("aria-label")||""))).length,
    cartCallers,
    calcOpenCartBtn: rect(document.getElementById("calcOpenCartBtn")),
  };
});
const at0 = await snap();
const results = [{ at: "scrollY=0", ...at0 }];
for (const y of [200, 300, 400, 500, 700]) {
  await page.evaluate((v) => { document.documentElement.style.scrollBehavior="auto"; window.scrollTo(0, v); }, y);
  await page.waitForTimeout(900);
  const s = await snap();
  results.push({ at: `scrollY=${y}`, bodyVeiled: s.bodyVeiled, mcNav: s.mcNav, mcNavInert: s.mcNavInert,
                 mcBtnOrder: s.mcBtnOrder, mcBtnOrderLabel: s.mcBtnOrderLabel, cartBtn: s.cartBtn });
}
// burger menu open at scrollY 0
await page.evaluate(() => window.scrollTo(0,0)); await page.waitForTimeout(600);
await page.locator("#burgerBtn").click().catch(()=>{}); await page.waitForTimeout(900);
const burgerOpen = await page.evaluate(() => {
  const m = document.getElementById("mobileMenu") || document.querySelector(".mobile-menu");
  if (!m) return null;
  const items = [...m.querySelectorAll("a,button")];
  return { open: getComputedStyle(m).display !== "none" && !m.hasAttribute("hidden"),
           items: items.length,
           labels: items.map(i => (i.textContent||"").trim().slice(0,28)).slice(0,24),
           cartEntries: items.filter(i => /openCart|корзин/i.test((i.getAttribute("onclick")||"")+" "+(i.textContent||"")+" "+(i.getAttribute("aria-label")||""))).length };
});
console.log(JSON.stringify({ anchor:"025b9b2 local _site", viewport:"390x844 DPR2", firstScreen: results[0], scrollLadder: results.slice(1), burgerOpen }, null, 1));
await browser.close();
