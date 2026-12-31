// Built-route witness probe for three MASTER rows (Product gb-is-my-strength):
//   GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS  — 9 routes, forced-colors, open/close, keyboard focus
//   SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE               — no-JS static fallback on a built article route
//   SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY           — Enter opens popover + focuses close, Escape restores
//
// STATUS: written by `[arena-agent · Архивариус · PR #617]` in AuditRepo wave 8. The Astro `dist/` of the
// Product was NOT reachable from that sandbox (Actions artifact storage and the Pages host are outside the
// egress allow-list; a local `astro build` is protocol-denied). The script was executed end-to-end ONLY
// against the legacy static Nagornaya pages committed in the Product repo (ROUTE_SET=legacy) to prove it
// runs; those results are a legacy-build data point, not the current Astro build. Whoever has `dist/`
// (or CI) runs:  BASE_URL=http://127.0.0.1:4177 ROUTE_SET=astro node built-route-witness-probe.mjs
//
// Requirements: playwright + a Chromium executable (see AuditRepo references/ARENA_BROWSER_READINESS.md §3).
// Needs: CHROMIUM_EXECUTABLE (path) — or edit the launch block to use @sparticuz/chromium as in the
// readiness doc. Headless, flags exactly ["--no-sandbox","--disable-dev-shm-usage"].
import { chromium as playwright } from "playwright";
import fs from "node:fs";

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:4177").replace(/\/$/, "");
const ROUTE_SET = process.env.ROUTE_SET || "astro";            // astro | legacy
const OUT = process.env.OUT || "./built-route-witness.json";
const EXEC = process.env.CHROMIUM_EXECUTABLE;
if (!EXEC) { console.error("CHROMIUM_EXECUTABLE is required (resolved via Chromium.executablePath(); do not guess a path)"); process.exit(2); }

const NAGORNAYA = ROUTE_SET === "legacy"
  ? ["/nagornaya/index.html","/nagornaya/chast-1/index.html","/nagornaya/chast-2/index.html","/nagornaya/chast-3/index.html","/nagornaya/chast-4/index.html","/nagornaya/chast-5/index.html","/nagornaya/istochniki/index.html","/nagornaya/nakhodki/index.html","/nagornaya/seriya/index.html"]
  : ["/nagornaya/","/nagornaya/chast-1/","/nagornaya/chast-2/","/nagornaya/chast-3/","/nagornaya/chast-4/","/nagornaya/chast-5/","/nagornaya/istochniki/","/nagornaya/nakhodki/","/nagornaya/seriya/"];
const FAQ_ROUTE = "/articles/20-antisovetov-pastoru/";

const browser = await playwright.launch({ executablePath: EXEC, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const out = { baseUrl: BASE_URL, routeSet: ROUTE_SET, startedAt: new Date().toISOString(), nagornaya: [], faq: null, strategicMap: null };

async function darkPixels(page, png) {
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data; let dark = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) < 128) dark++;
    return { w: c.width, h: c.height, darkPixels: dark };
  }, png.toString("base64"));
}

try {
  // ---------- NAGORNAYA: forced-colors on every route ----------
  for (const route of NAGORNAYA) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const rec = { route, http: null, menuBtn: false };
    try {
      const resp = await page.goto(BASE_URL + route, { waitUntil: "load", timeout: 20000 });
      rec.http = resp ? resp.status() : null;
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
      rec.title = await page.title();
      rec.bodyClass = await page.evaluate(() => document.body.className);
      rec.menuBtn = await page.locator("#menuBtn").count() === 1;
      if (rec.menuBtn) {
        const btn = page.locator("#menuBtn");
        rec.normal = { ...(await darkPixels(page, await btn.screenshot())), ...(await btn.evaluate(el => { const s = getComputedStyle(el), b = getComputedStyle(el.querySelector(".bar")); return { barBg: b.backgroundColor, border: s.borderTopWidth + " " + s.borderTopColor, visible: s.display !== "none" && el.getBoundingClientRect().width > 0 }; })) };
        await page.emulateMedia({ forcedColors: "active" }); await page.waitForTimeout(150);
        rec.forced = { ...(await darkPixels(page, await btn.screenshot())), ...(await btn.evaluate(el => { const s = getComputedStyle(el), b = getComputedStyle(el.querySelector(".bar")); return { barBg: b.backgroundColor, border: s.borderTopWidth + " " + s.borderTopColor }; })) };
        // keyboard: re-enter the button with a real key so :focus-visible applies
        await btn.focus(); await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab");
        rec.focus = await page.evaluate(() => { const el = document.activeElement; const s = getComputedStyle(el); return { active: el.id, focusVisible: el.matches(":focus-visible"), outline: s.outlineStyle + " " + s.outlineWidth + " " + s.outlineColor }; });
        // open/close under forced colors
        rec.open = await page.evaluate(() => { const b = document.getElementById("menuBtn"); const m = document.getElementById("mobileMenu"); const before = m ? getComputedStyle(m).display + "/" + getComputedStyle(m).visibility + "/" + m.getBoundingClientRect().width : "no-menu"; return { expandedBefore: b.getAttribute("aria-expanded"), menuBefore: before }; });
        await page.click("#menuBtn"); await page.waitForTimeout(250);
        rec.open = { ...rec.open, ...(await page.evaluate(() => { const b = document.getElementById("menuBtn"); const m = document.getElementById("mobileMenu"); return { expandedAfter: b.getAttribute("aria-expanded"), menuAfter: m ? getComputedStyle(m).display + "/" + getComputedStyle(m).visibility + "/" + Math.round(m.getBoundingClientRect().width) : "no-menu", menuDarkPixels: (() => { return null; })() }; })) };
        if (await page.locator("#mobileMenu").count()) { rec.open.menuPixels = await darkPixels(page, await page.locator("#mobileMenu").screenshot()); }
        await page.click("#menuBtn"); await page.waitForTimeout(250);
        rec.open.expandedClosed = await page.getAttribute("#menuBtn", "aria-expanded");
        rec.verdict = rec.forced.darkPixels > 0 && rec.normal.visible ? "AFFORDANCE-VISIBLE-IN-FORCED-COLORS" : "AFFORDANCE-LOST-IN-FORCED-COLORS";
      }
    } catch (e) { rec.error = String(e && e.message || e).slice(0, 200); }
    out.nagornaya.push(rec);
    await ctx.close();
  }

  if (ROUTE_SET === "astro") {
    // ---------- FAQ no-JS / JS ----------
    try {
      const nojs = await browser.newContext({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false });
      const p1 = await nojs.newPage(); await p1.goto(BASE_URL + FAQ_ROUTE, { waitUntil: "load", timeout: 20000 });
      const r1 = await p1.evaluate(() => { const qs = [...document.querySelectorAll(".faq-accordion__q[data-gb-faq-static]")]; const bodies = qs.map(q => document.getElementById(q.getAttribute("aria-controls"))).filter(Boolean); return { staticButtons: qs.length, expandedTrue: qs.filter(q => q.getAttribute("aria-expanded") === "true").length, disabled: qs.filter(q => q.disabled).length, firstBodyHeight: bodies[0] ? Math.round(bodies[0].getBoundingClientRect().height) : null, anyBodyCollapsed: bodies.filter(b => b.getBoundingClientRect().height === 0).length }; });
      await nojs.close();
      const js = await browser.newContext({ viewport: { width: 390, height: 800 } });
      const p2 = await js.newPage(); await p2.goto(BASE_URL + FAQ_ROUTE, { waitUntil: "load", timeout: 20000 }); await p2.waitForTimeout(400);
      const r2 = await p2.evaluate(() => { const qs = [...document.querySelectorAll(".faq-accordion__q")]; const bodies = qs.map(q => document.getElementById(q.getAttribute("aria-controls"))).filter(Boolean); return { buttons: qs.length, expandedTrue: qs.filter(q => q.getAttribute("aria-expanded") === "true").length, firstInert: bodies[0] ? bodies[0].inert : null, firstBodyHeight: bodies[0] ? Math.round(bodies[0].getBoundingClientRect().height) : null }; });
      await p2.click(".faq-accordion__q"); await p2.waitForTimeout(350);
      r2.afterClick = await p2.evaluate(() => { const q = document.querySelector(".faq-accordion__q"); const b = document.getElementById(q.getAttribute("aria-controls")); return { expanded: q.getAttribute("aria-expanded"), inert: b.inert, height: Math.round(b.getBoundingClientRect().height) }; });
      await js.close();
      out.faq = { route: FAQ_ROUTE, noJs: r1, js: r2, verdict: (r1.expandedTrue === r1.staticButtons && r1.disabled === r1.staticButtons && r1.firstBodyHeight > 0 && r2.firstBodyHeight === 0 && r2.afterClick.height > 0) ? "STATIC-FALLBACK-OK" : "CHECK-MANUALLY" };
    } catch (e) { out.faq = { route: FAQ_ROUTE, error: String(e && e.message || e).slice(0, 200) }; }

    // ---------- STRATEGIC MAP ----------
    try {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); await page.goto(BASE_URL + FAQ_ROUTE, { waitUntil: "load", timeout: 20000 }); await page.waitForTimeout(400);
      const trig = page.locator(".map-trigger").first();
      await trig.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
      const opened = await page.evaluate(() => { const p = document.getElementById("gb-strategic-map-popover"); const a = document.activeElement; return { popoverHidden: p ? p.hidden : null, popoverVisible: p ? !!(p.offsetWidth || p.offsetHeight) : null, activeClass: a ? a.className : null, activeIsClose: !!(a && a.classList && a.classList.contains("gb-strategic-map-popover__close")) }; });
      await page.keyboard.press("Escape"); await page.waitForTimeout(300);
      const closed = await page.evaluate(() => { const p = document.getElementById("gb-strategic-map-popover"); const a = document.activeElement; return { popoverHidden: p ? p.hidden : null, activeClass: a ? a.className : null, activeIsTrigger: !!(a && a.classList && a.classList.contains("map-trigger")) }; });
      out.strategicMap = { route: FAQ_ROUTE, opened, closed, verdict: (opened.popoverVisible && opened.activeIsClose && closed.popoverHidden && closed.activeIsTrigger) ? "FOCUS-ENTRY-OK" : "CHECK-MANUALLY" };
      await ctx.close();
    } catch (e) { out.strategicMap = { route: FAQ_ROUTE, error: String(e && e.message || e).slice(0, 200) }; }
  }
} finally {
  await browser.close();
  out.finishedAt = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ OUT, nagornaya: out.nagornaya.map(r => ({ route: r.route, http: r.http, menuBtn: r.menuBtn, normalDark: r.normal && r.normal.darkPixels, forcedDark: r.forced && r.forced.darkPixels, verdict: r.verdict, error: r.error })), faq: out.faq && out.faq.verdict, map: out.strategicMap && out.strategicMap.verdict }, null, 1));
}
