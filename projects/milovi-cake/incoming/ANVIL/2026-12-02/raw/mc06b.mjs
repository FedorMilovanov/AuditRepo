import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2 local _site", part2: "fixed attribution + coverage while open + literal html-class variant + site-wide scope + nav-sheet generalisation" };

// ---------- shared page-context helpers ----------
const H = {};
H.rules = () => {
  const hits = [];
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch (e) { hits.push({ source: sheet.href || "?", error: String(e).slice(0, 70) }); continue; }
    if (!rules) continue;
    const src = sheet.href ? sheet.href.split("/").pop() : (sheet.ownerNode && sheet.ownerNode.id ? "style#" + sheet.ownerNode.id : (sheet.ownerNode && sheet.ownerNode.closest("[data-anvil-inline]") ? "inline<style>" : "inline<style>"));
    const walk = (list, media) => {
      for (const r of list) {
        if (r.selectorText && /mc-consent-open/.test(r.selectorText)) hits.push({ source: src, sel: r.selectorText, css: r.style ? r.style.cssText : "", media: media || null });
        if (r.cssRules && r.cssRules.length) walk(r.cssRules, r.media ? r.media.mediaText : media);
      }
    };
    walk(rules, null);
  }
  return hits;
};
H.geom = () => {
  const vw = window.innerWidth, vh = window.innerHeight;
  const o = document.querySelector(".mc-consent-overlay"), d = document.getElementById("mc-consent-dialog");
  const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), areaPct: +(r.width * r.height / (vw * vh) * 100).toFixed(1) }; };
  const id = el => !el ? "?" : (el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
  const pts = {};
  for (const f of [0.1, 0.4, 0.9]) pts["y" + Math.round(f * 100)] = id(document.elementFromPoint(Math.round(vw / 2), Math.round(vh * f)));
  return { viewport: { w: vw, h: vh }, overlayOpen: o ? (!o.hidden && o.classList.contains("is-open")) : false, overlay: R(o), dialog: R(d),
           dialogHeightPctOfViewport: (d ? +(d.getBoundingClientRect().height / vh * 100).toFixed(1) : null),
           elementFromPoint: pts, ariaModal: d ? d.getAttribute("aria-modal") : null, role: d ? d.getAttribute("role") : null,
           ariaHiddenOverlay: o ? o.getAttribute("aria-hidden") : null };
};
H.sc = () => ({ scrollY: Math.round(window.scrollY), htmlOvX: getComputedStyle(document.documentElement).overflowX, htmlOvY: getComputedStyle(document.documentElement).overflowY,
                bodyOvY: getComputedStyle(document.body).overflowY, bodyPos: getComputedStyle(document.body).position, docHeight: document.documentElement.scrollHeight,
                bodyInlineOverflow: document.body.style.overflow || "", bodyClassHasConsent: document.body.classList.contains("mc-consent-open"),
                lockBodyType: typeof window.lockBody, unlockBodyType: typeof window.unlockBody });

const wheel = async (page, x, y, dy) => {
  const b = await page.evaluate(() => Math.round(window.scrollY));
  await page.mouse.move(x, y); await page.mouse.wheel(0, dy); await page.waitForTimeout(300);
  const a = await page.evaluate(() => Math.round(window.scrollY));
  return { before: b, after: a, delta: a - b };
};
const pageDown = async (page) => {
  const b = await page.evaluate(() => Math.round(window.scrollY));
  await page.keyboard.press("PageDown"); await page.waitForTimeout(300);
  const a = await page.evaluate(() => Math.round(window.scrollY));
  return { before: b, after: a, delta: a - b };
};

// ================= PART 1: deep re-measure on two routes =================
const deep = [];
for (const route of ["/svadebnye-torty/", "/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", e => errors.push(String(e).slice(0, 110)));
  const rec = { route };
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2600);

  rec.ruleAttribution = await page.evaluate(H.rules);
  rec.state = await page.evaluate(H.sc);
  rec.geomWhileOpen = await page.evaluate(H.geom);

  // coverage across widths while open
  rec.coverageByWidth = [];
  for (const w of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width: w, height: w <= 768 ? 844 : 900 }); await page.waitForTimeout(500);
    rec.coverageByWidth.push({ width: w, ...(await page.evaluate(H.geom)) });
  }
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);

  // cfD2: LITERAL variant — class moved to <html>, CSS untouched (selector still body.*)
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(200);
  rec.cfD2_literalHtmlClass = await page.evaluate(() => {
    const before = Math.round(window.scrollY);
    document.body.classList.remove("mc-consent-open");
    document.documentElement.classList.add("mc-consent-open");
    void document.documentElement.offsetHeight;
    return { scrollYBefore: before, scrollYAfter: Math.round(window.scrollY), htmlOvY: getComputedStyle(document.documentElement).overflowY, bodyOvY: getComputedStyle(document.body).overflowY,
             ruleStillMatchesBody: !!Array.from(document.styleSheets).length };
  });
  rec.cfD2_wheel = await wheel(page, 18, 832, 500);
  rec.cfD2_verdict = rec.cfD2_wheel.delta === 0 ? "LOCKS" : "INERT (page still scrolls)";
  await page.evaluate(() => { document.documentElement.classList.remove("mc-consent-open"); document.body.classList.add("mc-consent-open"); });
  await page.waitForTimeout(200);

  // does the page behind get the wheel, or the dialog? confirm scroll chaining target
  rec.wheelWhileOpen = await wheel(page, 18, 832, 500);
  rec.pageDownWhileOpen = await pageDown(page);
  rec.pageErrors = errors;
  deep.push(rec);
  await ctx.close();
}
out.deep = deep;

// ================= PART 2: site-wide scope census (30 pages) =================
const PAGES = ["/","/bento-torty/","/call/","/certificates/","/detskie-torty/","/dostavka-i-oplata/","/gallery/","/meringue-roll/","/o-konditere/","/otzyvy/","/prigorody/","/prigorody/gatchina/","/prigorody/kolpino/","/prigorody/krasnoe-selo/","/prigorody/kronshtadt/","/prigorody/kudrovo/","/prigorody/lomonosov/","/prigorody/murino/","/prigorody/pavlovsk/","/prigorody/peterhof/","/prigorody/pushkin/","/prigorody/sestroretsk/","/prigorody/shushary/","/prigorody/tosno/","/prigorody/vsevolozhsk/","/privacy/","/svadebnye-torty/","/tort-na-den-rozhdeniya/","/tort-s-dostavkoy/","/zakazat-tort-spb/"];
const scope = [];
for (const route of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  const rec = { route };
  try {
    const resp = await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
    rec.status = resp ? resp.status() : null;
    await page.waitForTimeout(1700);
    rec.open = await page.evaluate(() => { const o = document.querySelector(".mc-consent-overlay"); return o ? (!o.hidden && o.classList.contains("is-open")) : false; });
    rec.state = await page.evaluate(H.sc);
    rec.ruleSource = await page.evaluate(() => {
      const hits = [];
      for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch (e) { continue; } if (!rules) continue;
        const src = sheet.href ? sheet.href.split("/").pop() : (sheet.ownerNode && sheet.ownerNode.id ? "style#" + sheet.ownerNode.id : "inline<style>");
        const walk = (l, m) => { for (const r of l) { if (r.selectorText && /mc-consent-open/.test(r.selectorText)) hits.push(src + (m ? "@" + m : "")); if (r.cssRules && r.cssRules.length) walk(r.cssRules, r.media ? r.media.mediaText : m); } };
        walk(rules, null); }
      return hits;
    });
    if (rec.open) { rec.wheel = await wheel(page, 18, 832, 500); rec.pageDown = await pageDown(page); rec.geom = await page.evaluate(H.geom); }
  } catch (e) { rec.error = String(e).slice(0, 110); }
  scope.push(rec);
  await ctx.close();
}
out.scope = scope;

// ================= PART 3: nav sheet generalisation (nav.js without main.js) =================
const nav = [];
for (const route of ["/prigorody/", "/", "/svadebnye-torty/"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (e) {} });
  const page = await ctx.newPage();
  const rec = { route };
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2000);
  rec.hasSheetTrigger = await page.evaluate(() => !!document.getElementById("mcMoreBtn"));
  rec.lockBodyType = await page.evaluate(() => typeof window.lockBody);
  if (rec.hasSheetTrigger) {
    await page.evaluate(() => window.scrollTo(0, 900)); await page.waitForTimeout(250);
    const y0 = await page.evaluate(() => Math.round(window.scrollY));
    try { await page.click("#mcMoreBtn", { timeout: 6000 }); } catch (e) { rec.clickError = String(e).slice(0, 90); }
    await page.waitForTimeout(600);
    rec.sheetOpen = await page.evaluate(() => document.body.dataset.mcSheetOpen || null);
    rec.bodyInlineOverflow = await page.evaluate(() => document.body.style.overflow || "");
    rec.bodyPos = await page.evaluate(() => getComputedStyle(document.body).position);
    rec.scrollYAfterOpen = await page.evaluate(() => Math.round(window.scrollY));
    rec.scrollYBeforeOpen = y0;
    rec.wheelWithSheetOpen = await wheel(page, 18, 400, 500);
    try { await page.evaluate(() => document.getElementById("mcMoreBtn").click()); } catch (e) {}
    await page.waitForTimeout(500);
    rec.scrollYAfterClose = await page.evaluate(() => Math.round(window.scrollY));
    rec.positionRestored = rec.scrollYAfterClose === y0;
  }
  nav.push(rec); await ctx.close();
}
out.navSheet = nav;

await browser.close();
console.log(JSON.stringify(out, null, 1));
