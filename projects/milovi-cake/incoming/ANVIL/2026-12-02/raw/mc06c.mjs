import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2 local _site", part3: "wheel-absorption artifact, CALIPER's working fix variant, the class's second consumer (nav hiding), nav-sheet fallback" };

const st = () => ({ scrollY: Math.round(window.scrollY), htmlOvX: getComputedStyle(document.documentElement).overflowX, htmlOvY: getComputedStyle(document.documentElement).overflowY,
  bodyOvY: getComputedStyle(document.body).overflowY, bodyPos: getComputedStyle(document.body).position, docHeight: document.documentElement.scrollHeight,
  seScrollRange: document.scrollingElement ? document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight : null,
  dialog: (() => { const d = document.getElementById("mc-consent-dialog"); if (!d) return null; const r = d.getBoundingClientRect(); return { y: Math.round(r.y), h: Math.round(r.height), scrollTop: Math.round(d.scrollTop), scrollHeight: d.scrollHeight, clientHeight: d.clientHeight, scrollable: d.scrollHeight > d.clientHeight + 1 }; })(),
  nav: (() => { const n = document.getElementById("mcNav") || document.querySelector(".mc-nav"); if (!n) return null; const cs = getComputedStyle(n); const r = n.getBoundingClientRect(); return { id: n.id || n.className, transform: cs.transform, pointerEvents: cs.pointerEvents, y: Math.round(r.y), h: Math.round(r.height), inViewport: r.top < window.innerHeight && r.bottom > 0 }; })() });

const wheelAt = async (page, x, y, dy) => {
  const b = await page.evaluate(() => ({ w: Math.round(window.scrollY), d: (d => d ? Math.round(d.scrollTop) : null)(document.getElementById("mc-consent-dialog")) }));
  await page.mouse.move(x, y); await page.mouse.wheel(0, dy); await page.waitForTimeout(320);
  const a = await page.evaluate(() => ({ w: Math.round(window.scrollY), d: (d => d ? Math.round(d.scrollTop) : null)(document.getElementById("mc-consent-dialog")) }));
  return { point: { x, y }, dy, windowDelta: a.w - b.w, dialogScrollTopDelta: (a.d === null || b.d === null) ? null : a.d - b.d, before: b, after: a };
};
const keyDelta = async (page, k) => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.keyboard.press(k); await page.waitForTimeout(320); const a = await page.evaluate(() => Math.round(window.scrollY)); return a - b; };

// ---------- A: wheel-absorption artifact + CALIPER's working fix + nav-hiding consumer ----------
const A = [];
for (const route of ["/prigorody/", "/", "/gallery/", "/svadebnye-torty/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  const rec = { route };
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);
  rec.openState = await page.evaluate(st);
  // wheel at a point guaranteed OUTSIDE the dialog (above its top edge)
  const dy = await page.evaluate(() => { const d = document.getElementById("mc-consent-dialog"); const r = d ? d.getBoundingClientRect() : null; return r ? Math.max(8, Math.round(r.y / 2)) : 20; });
  rec.wheelOutsideDialog = await wheelAt(page, 195, dy, 500);
  rec.wheelInsideDialog = await wheelAt(page, 195, 832, 500);
  rec.pageDown = await keyDelta(page, "PageDown");

  // nav-hiding consumer of the SAME class
  rec.navWithClass = await page.evaluate(() => { const n = document.getElementById("mcNav") || document.querySelector(".mc-nav"); return n ? { transform: getComputedStyle(n).transform, pe: getComputedStyle(n).pointerEvents, y: Math.round(n.getBoundingClientRect().y), visible: n.getBoundingClientRect().top < window.innerHeight } : "no nav element"; });
  rec.navAfterRemovingClass = await page.evaluate(() => { document.body.classList.remove("mc-consent-open"); void document.body.offsetHeight; const n = document.getElementById("mcNav") || document.querySelector(".mc-nav"); return n ? { transform: getComputedStyle(n).transform, pe: getComputedStyle(n).pointerEvents, y: Math.round(n.getBoundingClientRect().y), visible: n.getBoundingClientRect().top < window.innerHeight } : "no nav element"; });
  await page.evaluate(() => document.body.classList.add("mc-consent-open"));
  await page.waitForTimeout(250);

  // CALIPER's stated working fix, applied literally
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(250);
  const yBefore = await page.evaluate(() => Math.round(window.scrollY));
  rec.fixApplied = await page.evaluate(() => {
    const s = document.createElement("style"); s.id = "anvil-mc06-fix";
    s.textContent = "body.mc-consent-open{position:fixed;top:0;left:0;right:0;width:100%;overflow:hidden}";
    document.head.appendChild(s);
    document.body.classList.remove("mc-consent-open"); void document.body.offsetHeight;
    document.body.classList.add("mc-consent-open"); void document.body.offsetHeight;
    return { scrollYBefore: 0, bodyPos: getComputedStyle(document.body).position, docHeight: document.documentElement.scrollHeight };
  });
  rec.fix_scrollYImmediately = await page.evaluate(() => Math.round(window.scrollY));
  rec.fix_yBeforeApply = yBefore;
  rec.fix_wheelOutside = await wheelAt(page, 195, dy, 500);
  rec.fix_pageDown = await keyDelta(page, "PageDown");
  rec.fix_scrollBy = await page.evaluate(() => { const b = Math.round(window.scrollY); window.scrollBy(0, 500); void document.body.offsetHeight; return { before: b, after: Math.round(window.scrollY) }; });
  // removal => does the page jump to top? (CALIPER's stated caveat)
  rec.fix_afterRemove = await page.evaluate(() => { const s = document.getElementById("anvil-mc06-fix"); s.remove(); document.body.classList.remove("mc-consent-open"); void document.body.offsetHeight; return { scrollY: Math.round(window.scrollY), bodyPos: getComputedStyle(document.body).position, docHeight: document.documentElement.scrollHeight }; });
  rec.fix_jumpedToTop = rec.fix_afterRemove.scrollY === 0 && yBefore > 0;
  A.push(rec); await ctx.close();
}
out.A = A;

// ---------- B: nav sheet fallback, measured properly ----------
const B = [];
for (const route of ["/prigorody/", "/meringue-roll/", "/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} });
  const page = await ctx.newPage();
  const rec = { route };
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2200);
  rec.baseline = await page.evaluate(() => ({ htmlOvX: getComputedStyle(document.documentElement).overflowX, htmlOvY: getComputedStyle(document.documentElement).overflowY, lockBody: typeof window.lockBody, trigger: !!document.getElementById("mcMoreBtn") }));
  if (rec.baseline.trigger) {
    await page.evaluate(() => window.scrollTo(0, 900)); await page.waitForTimeout(300);
    const y0 = await page.evaluate(() => Math.round(window.scrollY));
    await page.click("#mcMoreBtn", { timeout: 8000 }).catch(e => rec.clickError = String(e).slice(0, 80));
    await page.waitForTimeout(700);
    rec.sheet = await page.evaluate(() => {
      const sh = document.getElementById("mcSheet") || document.querySelector(".mc-sheet");
      const cs = sh ? getComputedStyle(sh) : null; const r = sh ? sh.getBoundingClientRect() : null;
      return { open: document.body.dataset.mcSheetOpen || null, bodyInlineOverflow: document.body.style.overflow || "", bodyPos: getComputedStyle(document.body).position,
               lockCount: document.body.dataset.lockCount || null, scrollY: Math.round(window.scrollY),
               sheet: sh ? { id: sh.id || sh.className, y: Math.round(r.y), h: Math.round(r.height), overflowY: cs.overflowY, scrollHeight: sh.scrollHeight, clientHeight: sh.clientHeight, position: cs.position } : null };
    });
    rec.sheet.y0 = y0;
    const outsideY = rec.sheet.sheet ? Math.max(8, Math.round(rec.sheet.sheet.y / 2)) : 20;
    rec.wheelOutsideSheet = await (async () => { const b = await page.evaluate(() => Math.round(window.scrollY)); await page.mouse.move(195, outsideY); await page.mouse.wheel(0, 500); await page.waitForTimeout(320); const a = await page.evaluate(() => Math.round(window.scrollY)); return { point: outsideY, before: b, after: a, delta: a - b }; })();
    rec.pageDownWithSheet = await keyDelta(page, "PageDown");
    await page.evaluate(() => document.getElementById("mcMoreBtn").click());
    await page.waitForTimeout(600);
    rec.afterClose = await page.evaluate(() => ({ scrollY: Math.round(window.scrollY), bodyPos: getComputedStyle(document.body).position, lockCount: document.body.dataset.lockCount || null, bodyInlineOverflow: document.body.style.overflow || "" }));
    rec.positionRestored = rec.afterClose.scrollY === y0;
  }
  B.push(rec); await ctx.close();
}
out.B = B;
await browser.close();
console.log(JSON.stringify(out, null, 1));
