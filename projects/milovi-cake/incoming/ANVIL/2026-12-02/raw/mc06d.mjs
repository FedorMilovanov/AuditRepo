import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2", part4: "why wheel is absorbed on /prigorody/ + is the nav-hiding rule a real second consumer of body.mc-consent-open" };

// ---- 1. wheel absorption forensics ----
const absorb = [];
for (const route of ["/prigorody/", "/", "/svadebnye-torty/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);
  const rec = { route };
  rec.target = await page.evaluate(() => {
    const id = el => !el ? "?" : (el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : ""));
    const el = document.elementFromPoint(195, 187);
    // nearest scrollable ancestor chain
    const chain = []; let n = el;
    while (n && n !== document.documentElement) {
      const cs = getComputedStyle(n);
      chain.push({ el: id(n), ovY: cs.overflowY, pos: cs.position, sh: n.scrollHeight, ch: n.clientHeight, scrollTop: Math.round(n.scrollTop), canScroll: n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(cs.overflowY) });
      n = n.parentElement;
    }
    return { at: "195,187", target: id(el), chain: chain.slice(0, 6) };
  });
  // instrument every scroll event during one wheel
  await page.evaluate(() => { window.__scrolled = []; const id = el => !el ? "?" : (el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
    document.addEventListener("scroll", e => { window.__scrolled.push(id(e.target === document ? document.documentElement : e.target)); }, true); });
  const b = await page.evaluate(() => ({ w: Math.round(window.scrollY), d: Math.round((document.getElementById("mc-consent-dialog") || {scrollTop:0}).scrollTop) }));
  await page.mouse.move(195, 187); await page.mouse.wheel(0, 500); await page.waitForTimeout(400);
  const a = await page.evaluate(() => ({ w: Math.round(window.scrollY), d: Math.round((document.getElementById("mc-consent-dialog") || {scrollTop:0}).scrollTop), ev: window.__scrolled.slice(0, 8) }));
  rec.wheel = { before: b, after: { w: a.w, d: a.d }, windowDelta: a.w - b.w, dialogDelta: a.d - b.d, scrollEvents: a.ev };
  // and at a second, clearly-backdrop point
  await page.mouse.move(8, 40); await page.mouse.wheel(0, 500); await page.waitForTimeout(400);
  rec.wheelTopLeft = await page.evaluate(() => Math.round(window.scrollY));
  rec.pageDown = await (async () => { const x = await page.evaluate(() => Math.round(window.scrollY)); await page.keyboard.press("PageDown"); await page.waitForTimeout(350); const y = await page.evaluate(() => Math.round(window.scrollY)); return { before: x, after: y, delta: y - x }; })();
  absorb.push(rec); await ctx.close();
}
out.absorb = absorb;

// ---- 2. nav-hiding rule as a second consumer ----
const navTests = [];
for (const route of ["/", "/prigorody/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2200);
  const rec = { route };
  const navInfo = () => page.evaluate(() => { const n = document.getElementById("mcNav") || document.querySelector(".mc-nav"); if (!n) return "no nav"; const cs = getComputedStyle(n), r = n.getBoundingClientRect(); return { transform: cs.transform, pe: cs.pointerEvents, y: Math.round(r.y), bottom: Math.round(r.bottom), inViewport: r.top < window.innerHeight && r.bottom > 0, bodyClass: document.body.className.split(/\s+/).filter(c => /consent|dock|nav/.test(c)).join(" ") }; });
  rec.atTop = await navInfo();
  await page.evaluate(() => window.scrollTo(0, 1500)); await page.waitForTimeout(900);
  rec.scrolledNoConsent = await navInfo();
  rec.addClass = await page.evaluate(() => { document.body.classList.add("mc-consent-open"); void document.body.offsetHeight; return true; });
  await page.waitForTimeout(400);
  rec.scrolledWithClass = await navInfo();
  rec.ruleExists = await page.evaluate(() => { const hits = []; for (const s of document.styleSheets) { let rs; try { rs = s.cssRules; } catch (e) { continue; } if (!rs) continue; const src = s.href ? s.href.split("/").pop().split("?")[0] : (s.ownerNode && s.ownerNode.id ? "style#" + s.ownerNode.id : "inline"); const walk = (l, m) => { for (const r of l) { if (r.selectorText && /mc-consent-open/.test(r.selectorText) && !/^body\.mc-consent-open$/.test(r.selectorText)) hits.push({ src, sel: r.selectorText, css: r.style.cssText, media: m || null }); if (r.cssRules && r.cssRules.length) walk(r.cssRules, r.media ? r.media.mediaText : m); } }; walk(rs, null); } return hits; });
  await page.evaluate(() => document.body.classList.remove("mc-consent-open")); await page.waitForTimeout(350);
  rec.afterRemove = await navInfo();
  navTests.push(rec); await ctx.close();
}
out.nav = navTests;
await browser.close();
console.log(JSON.stringify(out, null, 1));
