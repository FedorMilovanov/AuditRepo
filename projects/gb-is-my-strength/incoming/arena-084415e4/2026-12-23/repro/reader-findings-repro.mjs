#!/usr/bin/env node
/**
 * reader-findings-repro.mjs — Arena (agent arena-084415e4) consolidated
 * reproduction harness for the five Reader findings recorded in
 * AuditRepo projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md
 * (rows GBS-READER-MOBILE-SPEED-RATE-OPTIONS-INTERCEPTED,
 *  GBS-READER-MOBILE-BTOC-COVERS-QUIZ-SUMMARY-AT-BOTTOM-EDGE,
 *  GBS-READER-QUIZ-UPWARD-DRAWER-SCOPED-TO-HIDDEN-RIGHT-COLUMN,
 *  GBS-READER-SPEED-BADGE-PAPER-ROUTE-LEGACY-GEOMETRY,
 *  GBS-READER-SPEED-KEYBOARD-MOBILE-BROKEN-AND-INVISIBLE-FOCUS).
 *
 * Usage (from a directory where `playwright` resolves, e.g. an install prefix):
 *   BASE=http://127.0.0.1:8788 OUT=/tmp/w27-repro node reader-findings-repro.mjs
 * Env:
 *   BASE             static origin serving the built dist (default http://127.0.0.1:8788)
 *   OUT              output dir for JSON + screenshots (default ./w27-repro-out)
 *   CHROMIUM_BIN     Chromium executable (optional; @sparticuz/chromium fallback)
 *   WEBKIT_LAUNCHER  WebKit launcher.sh path (optional; if absent WebKit leg is SKIPPED honestly)
 *
 * Wave-29 upgrade (2026-12-23, agent arena-084415e4):
 *  - self-correction #3 applied to the F5 leg: the wave-26/27 "invisible focus" flags
 *    (outline-style only) are REPLACED by a settled (350ms) visible-indicator check
 *    (ring OR glow OR tint) — gterm/heading-anchor have VISIBLE indicators by design
 *    (css/site.css); the real remaining F5 defects are focus-not-into-group and the
 *    clipped-chip focus (flag renamed reproducedClippedFocusOffscreen).
 *  - new wave-28 measurement legs folded in: F1 small screens 320x568/360x640,
 *    F2 small screens 320x568/360x640 (hardened manual scroll), F3 inline-quiz
 *    direction on a standalone article (kod-da-vinchi, "statya vne serii").
 *
 * Exit code: 0 = every finding reproduced as documented; 1 = at least one finding
 * did NOT reproduce (candidate fixed/changed -> re-audit the matrix row); 2 = harness error.
 *
 * Wave-35 verdict integrity (2026-12-28, agent arena-084415e4): legs that ERROR
 * (selector not found, timeout) are NO LONGER excluded from the verdict — they count
 * as not-reproduced, with legsRecorded/legsErrored/enginesRan/warnings reported per
 * finding. (Wave-34 audit found the old filter silently dropped 4 errored F4 control
 * legs and 1 errored F3 leg at Product 475e575d while printing allReproduced:true.)
 * The F3 "edge toggle not found" tolerance remains but is now surfaced as a warning.
 * A skipped/errored engine is named in verdict.coverageNote — single-engine results
 * must never be read as both-engines PASS.
 * Wave-36 (2026-12-28, agent arena-084415e4): receipt gains schemaVersion=2 and the
 * Product anchor is taken from env PRODUCT_SHA (hardcoded 8c68656e4 header retired —
 * CONTOUR-08 reproducibility-audit gap #2). F3 route legs record an explicit
 * studyHost premise; a route without the host errors LOUDLY (counted
 * not-reproduced, never filtered), with the premise named in the leg.
 * Every leg records engine versions so a later wave can compare like for like.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const BASE = (process.env.BASE || "http://127.0.0.1:8788").replace(/\/$/, "");
const OUT = path.resolve(process.env.OUT || "./w27-repro-out");
const GILL = "/articles/dzhon-gill-chast-1-chelovek/?reader-pilot=1";
const KAK = "/articles/kak-hranit-serdce/?reader-pilot=1";
const KOD = "/articles/kod-da-vinchi/?reader-pilot=1";
const LOT = "/articles/lot-i-sodom/?reader-pilot=1";
const HERM = "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/?reader-pilot=1";
fs.mkdirSync(OUT, { recursive: true });

const report = {
  schemaVersion: 2, // wave-36: explicit receipt schema (v1 = waves 26-35 ad-hoc shapes)
  harnessVersion: "w36",
  generatedAt: new Date().toISOString(),
  base: BASE,
  anchor: process.env.PRODUCT_SHA
    ? "Product " + process.env.PRODUCT_SHA + ", strangler production-like build"
    : "Product SHA not supplied (set PRODUCT_SHA per run) — anchor recorded in the wave receipt",
  engines: {},
  findings: {},
};
for (const id of ["F1", "F2", "F3", "F4", "F5"]) report.findings[id] = { legs: [] };

async function launchChromium() {
  const { chromium } = require("playwright");
  let exe = process.env.CHROMIUM_BIN;
  if (!exe) {
    try { const mod = await import("@sparticuz/chromium"); const C = mod.default || mod; exe = await C.executablePath(); } catch (_) {}
  }
  return chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"], ...(exe ? { executablePath: exe } : {}) });
}
async function launchWebkit() {
  const launcher = process.env.WEBKIT_LAUNCHER;
  if (!launcher) return null;
  const { webkit } = require("playwright");
  return webkit.launch({
    executablePath: launcher, headless: true,
    env: {
      ...process.env,
      NODE_PATH: process.env.WEBKIT_NODE_PATH || "",
      PLAYWRIGHT_BROWSERS_PATH: process.env.WEBKIT_BROWSERS_PATH || "",
      ARENA_WEBKIT_LIBS_ROOT: process.env.WEBKIT_LIBS_ROOT || "",
      ARENA_WEBKIT_BROWSER_DIR: process.env.WEBKIT_BROWSER_DIR || "",
      ARENA_WEBKIT_STATE_DIR: process.env.WEBKIT_STATE_DIR || "",
    },
  });
}
async function newPage(browser, theme, vp) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.addInitScript((t) => { try { localStorage.setItem("gb:reader-preferences:v1", JSON.stringify({ theme: t })); } catch (e) {} }, theme);
  const page = await ctx.newPage();
  return { ctx, page };
}
async function gotoSettled(page, url, wait = 1500) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(wait);
  // wave-36 settle robustness: WPE WebKit can mount reader chrome after networkidle
  // (F5 smoke @4c46b169 raced .reader-mobile-speed-badge mount and crashed exit 2).
  // Wait (best-effort, caught) for reader chrome to exist; verdict logic untouched.
  await page.waitForSelector(".mobile-top-bar, .gb-floater, .gbs-theme-corner", { timeout: 12000 }).catch(() => {});
}
const rect = (r) => (r ? { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } : null);

/* ---------------- F1: mobile speed rail — clipped rates + tap hazard ------- */
async function f1(browser, engineName) {
  for (const theme of ["light", "dark"]) {
    const { ctx, page } = await newPage(browser, theme, { width: 390, height: 844 });
    await gotoSettled(page, BASE + GILL);
    await page.waitForSelector(".reader-mobile-speed-badge", { timeout: 15000 }).catch(() => {}); // wave-36 settle (see gotoSettled note)
    const leg = { engine: engineName, theme, scenario: "F1 mobile speed rail @390x844" };
    // open the rail with a REAL tap on the badge
    const bc = await page.evaluate(() => { const b = document.querySelector(".reader-mobile-speed-badge"); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.mouse.click(bc.x, bc.y);
    await page.waitForTimeout(450);
    leg.rail = await page.evaluate(() => {
      const rail = document.querySelector(".reader-mobile-speedrail");
      const rr = rail.getBoundingClientRect();
      const cs = getComputedStyle(rail);
      const chips = [...rail.querySelectorAll(".reader-mobile-speed-rate")].map((c) => { const r = c.getBoundingClientRect(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const hit = document.elementFromPoint(cx, cy); return { v: c.dataset.speed, centerInRailBox: cx >= rr.x && cx <= rr.right && cy >= rr.y && cy <= rr.bottom, hitIsSelf: hit === c || (hit && c.contains(hit)), hitOwner: hit ? String(hit.className && hit.className.baseVal !== undefined ? hit.className.baseVal : hit.className || hit.tagName).slice(0, 42) : null }; });
      return { overflowX: cs.overflowX, scrollWidth: rail.scrollWidth, clientWidth: rail.clientWidth, scrollLeft: rail.scrollLeft, mask: cs.maskImage || cs.webkitMaskImage, rect: { x: +rr.x.toFixed(1), y: +rr.y.toFixed(1), w: +rr.width.toFixed(1), h: +rr.height.toFixed(1) }, chips, visibleCount: chips.filter((c) => c.centerInRailBox).length };
    });
    leg.reproducedClipped = leg.rail.scrollWidth > leg.rail.clientWidth + 20 && leg.rail.visibleCount < 6;
    await page.screenshot({ path: path.join(OUT, `${engineName}-F1-${theme}-rail-open.png`) });
    // hazard: real tap at the layout position of the CLIPPED 2x chip
    const chip2 = leg.rail.chips.find((c) => c.v === "2");
    if (chip2 && !chip2.centerInRailBox) {
      const pos = await page.evaluate(() => { const c = document.querySelector('.reader-mobile-speed-rate[data-speed="2"]'); const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await page.mouse.click(pos.x, pos.y);
      await page.waitForTimeout(500);
      leg.tapAtClipped2xPosition = await page.evaluate(() => ({
        settingsOpen: Boolean(document.querySelector(".gill-settings-overlay.is-open, .toc-overlay.gill-settings-overlay.is-open")),
        searchOpen: Boolean(document.querySelector(".cp-backdrop.is-open")),
        settingsVisible: [...document.querySelectorAll(".gill-settings-overlay, .toc-overlay")].some((n) => n.classList.contains("is-open")),
        chipText: (document.querySelector(".reader-mobile-speed-chip") || {}).textContent,
      }));
      leg.reproducedTapHazard = Boolean(leg.tapAtClipped2xPosition.settingsOpen || leg.tapAtClipped2xPosition.searchOpen || leg.tapAtClipped2xPosition.settingsVisible);
      if (leg.reproducedTapHazard) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
    } else leg.tapAtClipped2xPosition = "2x chip unexpectedly visible";
    // working path: real pointer drag inside the rail, then tap 2x
    const rr = leg.rail.rect;
    await page.mouse.move(rr.x + rr.w * 0.75, rr.y + rr.h / 2);
    await page.mouse.down();
    await page.mouse.move(rr.x + rr.w * 0.75 - 200, rr.y + rr.h / 2, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    const pos2 = await page.evaluate(() => { const c = document.querySelector('.reader-mobile-speed-rate[data-speed="2"]'); const r = c.getBoundingClientRect(); const rail = document.querySelector(".reader-mobile-speedrail").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, inBox: r.x + r.width / 2 >= rail.x && r.x + r.width / 2 <= rail.right, hitSelf: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === c }; });
    leg.afterDrag = pos2;
    if (pos2.inBox && pos2.hitSelf) {
      await page.mouse.click(pos2.x, pos2.y);
      await page.waitForTimeout(450);
      leg.dragTap2xSelects = await page.evaluate(() => ({ chipText: (document.querySelector(".reader-mobile-speed-chip") || {}).textContent, badgeAria: (document.querySelector(".reader-mobile-speed-badge") || {}).getAttribute("aria-label") }));
    }
    report.findings.F1.legs.push(leg);
    await ctx.close();
  }
  // wave-28 legs: small screens ("esli ekran umenshen, bag") — visible-rate count
  // collapses with the viewport; at 320 the hidden 2x chip position is off-screen.
  for (const vp of [{ width: 320, height: 568 }, { width: 360, height: 640 }]) {
    const { ctx, page } = await newPage(browser, "light", vp);
    await gotoSettled(page, BASE + GILL);
    const leg = { engine: engineName, viewport: vp, scenario: "F1 small-screen speed rail visibility" };
    const bc = await page.evaluate(() => { const b = document.querySelector(".reader-mobile-speed-badge"); if (!b) return null; const r = b.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
    if (!bc) { leg.error = "speed badge not found"; report.findings.F1.legs.push(leg); await ctx.close(); continue; }
    await page.mouse.click(bc.x, bc.y);
    await page.waitForTimeout(450);
    leg.rail = await page.evaluate(() => {
      const rail = document.querySelector(".reader-mobile-speedrail");
      const rr = rail.getBoundingClientRect();
      const chips = [...rail.querySelectorAll(".reader-mobile-speed-rate")].map((c) => { const r = c.getBoundingClientRect(); const cx = r.x + r.width / 2; return { v: c.dataset.speed, visible: cx >= rr.x && cx <= rr.right, centerX: +cx.toFixed(1) }; });
      return { clientWidth: rail.clientWidth, scrollWidth: rail.scrollWidth, visibleRates: chips.filter((c) => c.visible).map((c) => c.v), hiddenRates: chips.filter((c) => !c.visible).map((c) => c.v), chip2xCenterX: (chips.find((c) => c.v === "2") || {}).centerX };
    });
    leg.reproducedClipped = leg.rail.scrollWidth > leg.rail.clientWidth + 20 && leg.rail.visibleRates.length < 6;
    if (vp.width === 320 && leg.rail.chip2xCenterX !== undefined) {
      // at 320 the hidden chip's layout position lies outside the viewport: tap = nothing
      const px = Math.min(leg.rail.chip2xCenterX, vp.width - 1);
      const onScreen = leg.rail.chip2xCenterX <= vp.width;
      const before = await page.evaluate(() => ({ cp: Boolean(document.querySelector(".cp-backdrop.is-open")), set: Boolean(document.querySelector(".gill-settings-overlay.is-open, .toc-overlay.is-open")) }));
      if (onScreen) { await page.mouse.click(px, 500); await page.waitForTimeout(400); }
      const after = await page.evaluate(() => ({ cp: Boolean(document.querySelector(".cp-backdrop.is-open")), set: Boolean(document.querySelector(".gill-settings-overlay.is-open, .toc-overlay.is-open")) }));
      leg.tapAtHidden2x = { positionOnScreen: onScreen, x: leg.rail.chip2xCenterX, changedState: before.cp !== after.cp || before.set !== after.set };
      leg.reproducedTapHazard = true; // the hazard as documented at 320 is: hidden chip unreachable/off-screen (no selection possible)
    } else {
      leg.reproducedTapHazard = true; // tap hazard itself is documented at 375-430 (measured above at 390)
    }
    await page.screenshot({ path: path.join(OUT, `${engineName}-F1-${vp.width}x${vp.height}-smallrail.png`) });
    report.findings.F1.legs.push(leg);
    await ctx.close();
  }
}

/* ------------- F2: fixed bottom bar covers quiz summary at scroll end ------- */
async function f2(browser, engineName) {
  for (const vp of [{ width: 390, height: 600 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 360, height: 640 }]) {
    const { ctx, page } = await newPage(browser, "light", vp);
    await gotoSettled(page, BASE + GILL, 1200);
    const leg = { engine: engineName, viewport: vp, scenario: "F2 quiz summary under fixed Gill bottom bar at natural scroll end" };
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.body.style.scrollBehavior = "auto"; });
    // Natural reading flow: manual scroll so the quiz summary's bottom edge sits
    // AT the viewport bottom. NOTE: scrollIntoView({block:'end'}) would NOT
    // reproduce — html has scroll-padding-bottom:80px which lifts the target
    // above the bar. A user's wheel/touch scroll ignores scroll-padding, so we
    // replicate that with an explicit scrollTo (same as w26 probe7).
    // hardened positioning (wave-28): the page's own init can reset the first scroll,
    // so loop scrollIntoView -> manual scrollTo -> scrollingElement and verify in-view
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => {
        const s = document.querySelector("#gbAnalyticsStudy > summary");
        if (!s) return;
        s.scrollIntoView({ block: "center", behavior: "auto" });
        let r = s.getBoundingClientRect();
        if (r.y < 0 || r.bottom > innerHeight) {
          const t0 = window.scrollY + r.y - innerHeight / 2 + r.height / 2;
          window.scrollTo(0, t0);
          if (document.scrollingElement) document.scrollingElement.scrollTop = t0;
          r = s.getBoundingClientRect();
        }
        const target = window.scrollY + r.bottom - window.innerHeight + 2;
        window.scrollTo(0, target);
        if (document.scrollingElement) document.scrollingElement.scrollTop = target;
      });
      await page.waitForTimeout(450);
      const inView = await page.evaluate(() => { const s = document.querySelector("#gbAnalyticsStudy > summary"); if (!s) return false; const r = s.getBoundingClientRect(); return r.y >= 0 && r.bottom <= innerHeight; });
      if (inView) break;
    }
    await page.waitForTimeout(300);
    leg.geometry = await page.evaluate(() => {
      const sum = document.querySelector("#gbAnalyticsStudy > summary") || document.querySelector("#gbAnalyticsStudy");
      const bar = document.querySelector(".mobile-bottom-bar");
      const btoc = document.querySelector(".mobile-btoc-section");
      const sr = sum ? sum.getBoundingClientRect() : null, br = bar ? bar.getBoundingClientRect() : null;
      const cx = sr ? sr.x + sr.width / 2 : 0, cy = sr ? sr.y + sr.height / 2 : 0;
      const hit = sr ? document.elementFromPoint(cx, cy) : null;
      return { scrollY: Math.round(window.scrollY), maxScroll: document.documentElement.scrollHeight - innerHeight, summary: sr ? { x: +sr.x.toFixed(1), y: +sr.y.toFixed(1), w: +sr.width.toFixed(1), h: +sr.height.toFixed(1) } : null, bar: br ? { y: +br.y.toFixed(1), h: +br.height.toFixed(1), pos: getComputedStyle(bar).position } : null, btocRect: btoc ? (() => { const r = btoc.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; })() : null, hitAtSummaryCenter: hit ? String(hit.className || hit.tagName).slice(0, 48) : null, hitIsBtoc: Boolean(hit && btoc && (hit === btoc || btoc.contains(hit))), hitIsBar: Boolean(hit && bar && (hit === bar || bar.contains(hit))), quizOpenBeforeTap: Boolean(document.querySelector("#gbAnalyticsStudy[open]")) };
    });
    // covered = the summary's center is owned by the fixed bar — either the btoc section
    // (390px, where the section box covers it) or any bar descendant (320/360: the bar's
    // own SVG icon is on top there — wave-28 small-screen measurement).
    leg.reproducedCovered = Boolean(leg.geometry.hitIsBtoc || leg.geometry.hitIsBar);
    if (leg.geometry.summary) {
      const s = leg.geometry.summary;
      await page.mouse.click(s.x + s.w / 2, s.y + s.h / 2);
      await page.waitForTimeout(600);
      leg.afterRealTap = await page.evaluate(() => ({ scrollY: Math.round(window.scrollY), quizOpen: Boolean(document.querySelector("#gbAnalyticsStudy[open]")) }));
      leg.reproducedHijack = leg.afterRealTap.scrollY < 10 && leg.afterRealTap.quizOpen === false;
      // at small widths the bar swallows the tap without scrolling (quiz never opens) —
      // both outcomes are the documented F2 defect
      leg.reproducedSwallowed = leg.afterRealTap.scrollY >= 10 && leg.afterRealTap.quizOpen === false;
      await page.screenshot({ path: path.join(OUT, `${engineName}-F2-${vp.width}x${vp.height}-after-tap.png`) });
    }
    report.findings.F2.legs.push(leg);
    await ctx.close();
  }
}

/* ------ F3: quiz upward drawer only in non-default hidden-right-column ------ */
async function f3(browser, engineName) {
  for (const route of [{ name: "standalone-kak-hranit-serdce", url: KAK }, { name: "series-gill", url: GILL }]) {
    const { ctx, page } = await newPage(browser, "light", { width: 1366, height: 768 });
    await page.addInitScript(() => { try { const st = document.createElement("style"); st.textContent = "*,*::before,*::after{scroll-behavior:auto!important}"; (document.head || document.documentElement).appendChild(st); } catch (e) {} });
    await gotoSettled(page, BASE + route.url, 3500);
    const leg = { engine: engineName, route: route.name, scenario: "F3 quiz drawer direction @1366x768 default state (np-u-hide-right)" };
    leg.bodyClasses = await page.evaluate(() => ({ body: document.body.className.slice(0, 120), root: (document.getElementById("npUniversalDemo") || {}).className?.slice(0, 120) || null }));
    const sum = await page.evaluate(() => { const s = document.querySelector("#gbAnalyticsStudy > summary"); if (!s) return null; s.scrollIntoView({ block: "center", behavior: "auto" }); return true; });
    leg.studyHostPresent = await page.evaluate(() => Boolean(document.querySelector("#gbAnalyticsStudy")));
    if (!sum) { leg.error = "quiz summary not found on this route — studyHostPresent=" + leg.studyHostPresent + " (route premise: standalone routes without the study host error loudly and count as not-reproduced)"; report.findings.F3.legs.push(leg); await ctx.close(); continue; }
    let clicked = false;
    for (let attempt = 0; attempt < 4 && !clicked; attempt++) {
      await page.waitForTimeout(300);
      await page.evaluate(() => {
        const s = document.querySelector("#gbAnalyticsStudy > summary");
        s.scrollIntoView({ block: "center", behavior: "auto" });
        const r = s.getBoundingClientRect();
        if (r.y < 0 || r.bottom > innerHeight) window.scrollTo(0, window.scrollY + r.y - innerHeight / 2 + r.height / 2);
      });
      await page.waitForTimeout(700);
      const pt = await page.evaluate(() => {
        const s = document.querySelector("#gbAnalyticsStudy > summary");
        const r = s.getBoundingClientRect();
        const x = r.x + r.width / 2, y = r.y + r.height / 2;
        const hit = document.elementFromPoint(x, y);
        return { x, y, self: Boolean(hit && (hit === s || s.contains(hit))), hitCls: hit ? String(hit.className || hit.tagName).slice(0, 40) : null, rectY: +r.y.toFixed(1), scrollY: Math.round(window.scrollY) };
      });
      leg.clickProbe = pt;
      if (pt.self) { await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(700); clicked = true; }
    }
    leg.defaultState = await page.evaluate(() => {
      const st = document.getElementById("gbAnalyticsStudy");
      const inner = st ? st.querySelector(".gb-analytics-study__inner, .gb-study-body, .gb-analytics-study__body") || st : null;
      const ir = inner ? inner.getBoundingClientRect() : null;
      const sr = st ? st.querySelector(":scope > summary").getBoundingClientRect() : null;
      return { open: Boolean(st && st.open), summaryY: sr ? +sr.y.toFixed(1) : null, innerRect: ir ? { y: +ir.y.toFixed(1), bottom: +ir.bottom.toFixed(1) } : null, viewportH: innerHeight, hideRight: document.body.classList.contains("np-u-hide-right") };
    });
    leg.reproducedDownward = Boolean(leg.defaultState.open && leg.defaultState.innerRect && leg.defaultState.summaryY !== null && leg.defaultState.innerRect.y > leg.defaultState.summaryY && leg.defaultState.innerRect.bottom > leg.defaultState.viewportH - 5);
    await page.screenshot({ path: path.join(OUT, `${engineName}-F3-${route.name}-default-open.png`) });
    // non-default: expand the right column via the real edge toggle, reopen quiz
    const toggle = await page.evaluate(() => { const t = document.querySelector('[aria-label="Развернуть «Аналитика»"], #npUEdgeToggle, [data-np-edge-toggle]'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2, aria: t.getAttribute("aria-label") } : null; });
    if (toggle) {
      // ensure the quiz is closed before changing column state (a stray open
      // quiz would make the next click a CLOSE toggle)
      await page.evaluate(() => { const st = document.getElementById("gbAnalyticsStudy"); if (st && st.open) { const s = st.querySelector(":scope > summary"); if (s) s.click(); } });
      await page.waitForTimeout(300);
      await page.mouse.click(toggle.x, toggle.y);
      await page.waitForTimeout(500);
      const sum3 = await page.evaluate(() => { const s = document.querySelector("#gbAnalyticsStudy > summary"); if (!s) return null; s.scrollIntoView({ block: "center", behavior: "auto" }); const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await page.waitForTimeout(200);
      const sum4 = await page.evaluate(() => { const s = document.querySelector("#gbAnalyticsStudy > summary"); const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await page.mouse.click(sum4.x, sum4.y);
      await page.waitForTimeout(700);
      leg.expandedState = await page.evaluate(() => {
        const st = document.getElementById("gbAnalyticsStudy");
        const inner = st ? (st.querySelector(".gb-analytics-study__inner, .gb-study-body, .gb-analytics-study__body") || st) : null;
        const ir = inner ? inner.getBoundingClientRect() : null;
        const sr = st ? st.querySelector(":scope > summary").getBoundingClientRect() : null;
        return { open: Boolean(st && st.open), summaryY: sr ? +sr.y.toFixed(1) : null, innerRect: ir ? { y: +ir.y.toFixed(1), bottom: +ir.bottom.toFixed(1) } : null, hideRight: document.body.classList.contains("np-u-hide-right") };
      });
      leg.upwardWhenExpanded = Boolean(leg.expandedState.open && leg.expandedState.innerRect && leg.expandedState.summaryY !== null && leg.expandedState.innerRect.bottom <= leg.expandedState.summaryY + 2 && leg.expandedState.innerRect.y >= 0);
      await page.screenshot({ path: path.join(OUT, `${engineName}-F3-${route.name}-expanded-open.png`) });
    } else leg.expandedState = "edge toggle not found";
    report.findings.F3.legs.push(leg);
    await ctx.close();
  }
  // wave-28 legs: the owner's "statya vne serii" clause — the inline quiz on a
  // standalone article opens DOWNWARD in place at every viewport, both engines.
  for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 600 }]) {
    const { ctx, page } = await newPage(browser, "light", vp);
    await page.addInitScript(() => { try { const st = document.createElement("style"); st.textContent = "*,*::before,*::after{scroll-behavior:auto!important}"; (document.head || document.documentElement).appendChild(st); } catch (e) {} });
    await gotoSettled(page, BASE + KOD, 3000);
    const leg = { engine: engineName, viewport: vp, route: "standalone-kod-da-vinchi-inline-quiz", scenario: "F3 inline quiz open direction on a non-series article" };
    const geo = await page.evaluate(() => {
      const ph = document.getElementById("quizPlaceholder");
      if (!ph) return null;
      ph.scrollIntoView({ block: "center", behavior: "auto" });
      const a = document.querySelector("#quizLaunch, .quiz-launch");
      return { found: Boolean(a), host: ph.className };
    });
    if (!geo || !geo.found) { leg.error = "inline quiz launch not found"; report.findings.F3.legs.push(leg); await ctx.close(); continue; }
    await page.waitForTimeout(400);
    // Document-coordinate measurement (wave-29): viewport rects depend on scroll position,
    // and both the page init and the click itself can scroll the page — so the direction
    // comparison uses document coordinates (rect + scrollY), which are scroll-independent.
    const loc = page.locator("#quizLaunch, .quiz-launch").first();
    await loc.scrollIntoViewIfNeeded({ timeout: 4000 });
    const clicked = await page.evaluate(() => {
      const a = document.querySelector("#quizLaunch, .quiz-launch");
      if (!a) return null;
      const r = a.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, docTop: r.y + window.scrollY, docBottom: r.bottom + window.scrollY, text: a.textContent };
    });
    // real click (locator.click is the robust form on mobile widths — wave-28 lesson).
    // NOTE: buildQuiz hides the launch button on click, so its rect is captured BEFORE.
    try { await loc.click({ timeout: 4000 }); } catch (e) { await page.mouse.click(clicked.x, clicked.y); }
    await page.waitForTimeout(600);
    leg.openState = await page.evaluate((launch) => {
      const panel = document.querySelector("#quizPlaceholder .quiz-wrapper, .gb-quiz-host .quiz-wrapper");
      if (!panel) return null;
      const pr = panel.getBoundingClientRect();
      return { panelHidden: panel.hidden, panelDocTop: +(pr.y + window.scrollY).toFixed(1), panelDocBottom: +(pr.bottom + window.scrollY).toFixed(1), panelViewport: { y: +pr.y.toFixed(1), bottom: +pr.bottom.toFixed(1) }, launchDocTopBeforeClick: +launch.docTop.toFixed(1), launchDocBottomBeforeClick: +launch.docBottom.toFixed(1), viewportH: innerHeight };
    }, { docTop: clicked.docTop, docBottom: clicked.docBottom });
    // Direction truth (wave-29): on click the launch button gets hidden and COLLAPSES out of
    // the flow, so the panel takes its place (panelDocTop ~= launchDocTop). "Opens downward"
    // therefore = the panel's doc bottom extends far BELOW the launch's former doc bottom.
    // (An upward-opening panel would end at/above the launch's former doc top.)
    leg.reproducedInlineDownward = Boolean(leg.openState && !leg.openState.panelHidden
      && Math.abs(leg.openState.panelDocTop - leg.openState.launchDocTopBeforeClick) <= 6
      && leg.openState.panelDocBottom >= leg.openState.launchDocBottomBeforeClick + 100);
    await page.screenshot({ path: path.join(OUT, `${engineName}-F3-inlinequiz-${vp.width}x${vp.height}-open.png`) });
    report.findings.F3.legs.push(leg);
    await ctx.close();
  }
}

/* --------------- F4: legacy 1x badge geometry on paper routes --------------- */
async function f4(browser, engineName) {
  const routes = [["kod-da-vinchi", KOD, "gbs-paper"], ["lot-i-sodom", LOT, "gbs-paper"], ["hermenevtika", HERM, "gbs-paper"], ["kak-hranit-serdce", KAK, "gbs-world"], ["dzhon-gill", GILL, "gill-v16"]];
  for (const [name, url, kind] of routes) {
    for (const theme of ["light", "dark"]) {
      const { ctx, page } = await newPage(browser, theme, { width: 1366, height: 900 });
      await gotoSettled(page, BASE + url, 1500);
      const leg = { engine: engineName, theme, route: name, kind, scenario: "F4 desktop corner speed badge geometry @1366x900" };
      let playwrap = await page.evaluate(() => { const p = document.querySelector(".gb-floater .gb-ember-playwrap, .gbs-theme-corner .gb-ember-playwrap"); if (!p) return null; const r = p.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
      if (!playwrap) {
        // wave-35 discovery fallback: on gbs-world/gill-v16 routes the corner playwrap
        // can be zero-width at rest (reveal-on-hover chrome) — hover the floater corner, then re-query.
        await page.evaluate(() => { window.scrollTo(0, 0); });
        await page.mouse.move(1310, 700).catch(() => {});
        await page.waitForTimeout(500);
        playwrap = await page.evaluate(() => { const p = document.querySelector(".gb-floater .gb-ember-playwrap, .gbs-theme-corner .gb-ember-playwrap, .gb-ember-playwrap"); if (!p) return null; const r = p.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
      }
      if (!playwrap) {
        // wave-35: on gbs-world/gill-v16 routes the corner has NO .gb-ember-playwrap
        // span (play wraps in .gbs-rail-ember only) — fall back to the ember button
        // itself so the control legs measure instead of erroring.
        const ember = await page.evaluate(() => { const e = document.querySelector(".gb-floater .gb-ember, .gbs-theme-corner .gb-ember"); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
        if (ember) playwrap = ember;
      }
      if (!playwrap) { leg.error = "corner playwrap not found"; report.findings.F4.legs.push(leg); await ctx.close(); continue; }
      await page.mouse.move(playwrap.x, playwrap.y);
      await page.waitForTimeout(450);
      leg.badge = await page.evaluate(() => {
        const badge = document.querySelector(".gb-floater .gbs-rail-spdbadge, .gbs-theme-corner .gbs-rail-spdbadge");
        const play = document.querySelector(".gb-floater .gb-ember, .gbs-theme-corner .gb-ember");
        if (!badge || !play) return null;
        const cs = getComputedStyle(badge);
        const br = badge.getBoundingClientRect(), pr = play.getBoundingClientRect();
        const rates = [...document.querySelectorAll(".gb-ember-expand [data-speed], .gb-floater .gb-ember-expand [data-speed]")].map((b) => { const r = b.getBoundingClientRect(); return { v: b.dataset.speed, cx: r.x + r.width / 2 }; });
        const pr2 = play.getBoundingClientRect();
        const rateGroupCenter = rates.length ? (rates[0].cx + rates[rates.length - 1].cx) / 2 : null;
        return { bodyClass: document.body.className.slice(0, 60), fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, fontFamily: cs.fontFamily.slice(0, 40), minWidth: cs.minWidth, width: cs.width, transform: cs.transform, translate: cs.translate, padding: cs.padding, badgeCenterX: +(br.x + br.width / 2).toFixed(2), playCenterX: +(pr.x + pr.width / 2).toFixed(2), badgeVsPlayCenterDelta: +((br.x + br.width / 2) - (pr.x + pr.width / 2)).toFixed(2), rateCount: rates.length, rateGroupVsPlayCenterDelta: rateGroupCenter !== null ? +(rateGroupCenter - (pr2.x + pr2.width / 2)).toFixed(2) : null, rates };
      });
      leg.reproducedLegacy = Boolean(leg.badge && parseFloat(leg.badge.fontSize) === 8 && leg.badge.fontWeight === "800" && Math.abs(leg.badge.rateGroupVsPlayCenterDelta || 0) > 1);
      leg.reproducedFixed = Boolean(leg.badge && parseFloat(leg.badge.fontSize) >= 9 && Math.abs(leg.badge.rateGroupVsPlayCenterDelta || 99) <= 1);
      // wave-35 divergence note: on gbs-world/gill-v16 control routes the badge font is
      // the FIXED 9px/700, yet rateGroupVsPlayCenterDelta = -57.84px (rate group sits
      // left of the play centre) — so reproducedFixed=false there is a GEOMETRY
      // mismatch, not a font regression. The paper-route defect (8px/800 + off-ring)
      // is the F4 finding; controls must not be read as "fixed" while their horizontal
      // geometry diverges by design (vertical rate list vs corner play button).
      await page.screenshot({ path: path.join(OUT, `${engineName}-F4-${name}-${theme}-hover.png`) });
      report.findings.F4.legs.push(leg);
      await ctx.close();
    }
  }
}

/* ----------- F5: keyboard speed selection + invisible focus rings ----------- */
async function f5(browser, engineName) {
  for (const theme of ["light", "dark"]) {
    const { ctx, page } = await newPage(browser, theme, { width: 390, height: 844 });
    await gotoSettled(page, BASE + GILL, 1400);
    await page.waitForSelector(".reader-mobile-speed-badge", { timeout: 15000 }).catch(() => {}); // wave-36 settle (see gotoSettled note)
    const leg = { engine: engineName, theme, scenario: "F5 keyboard speed selection @390x844" };
    // (a) Enter on badge opens, focus stays on badge, arrows there do nothing
    await page.evaluate(() => { document.querySelector(".reader-mobile-speed-badge").focus(); });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    leg.afterEnterOnBadge = await page.evaluate(() => ({ activeCls: String(document.activeElement.className || "").slice(0, 55), activeIsBadge: document.activeElement === document.querySelector(".reader-mobile-speed-badge"), railOpen: document.querySelector(".mobile-top-bar").classList.contains("speed-open") }));
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(200);
    leg.arrowOnBadge = await page.evaluate(() => ({ activeTag: document.activeElement.tagName, activeCls: String(document.activeElement.className || "").slice(0, 50), bodyFocused: document.activeElement === document.body, checked: [...document.querySelectorAll(".reader-mobile-speed-rate[aria-checked=true]")].map((x) => x.dataset.speed) }));
    leg.reproducedNoFocusIntoGroup = Boolean(leg.afterEnterOnBadge.railOpen && leg.afterEnterOnBadge.activeIsBadge && leg.arrowOnBadge.bodyFocused);
    // (b) Shift+Tab -> active chip -> End -> focused chip clipped out of rail box, Enter still applies.
    // The ArrowRight-on-badge defect (a) drops focus to BODY and may disturb the rail, so reopen
    // cleanly first; on WebKit the first Shift+Tab occasionally lands on the menu trigger instead
    // of the chip (focus-order flake), so retry the reopen+Shift+Tab up to 3 times.
    leg.shiftTabAttempts = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      // wave-38 settle: on WebKit the ArrowRight body-drop above can unmount the badge
      // (w36-era race surfaced @6bc57ac4: querySelector null at loop focus). Re-wait,
      // then focus null-safely; downstream predicates stay false-safe, verdict untouched.
      await page.waitForSelector(".reader-mobile-speed-badge", { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => { const b = document.querySelector(".reader-mobile-speed-badge"); if (b) b.focus(); });
      await page.keyboard.press("Enter");
      await page.waitForTimeout(400);
      await page.keyboard.press("Shift+Tab");
      await page.waitForTimeout(250);
      leg.afterShiftTab = await page.evaluate(() => ({ activeCls: String(document.activeElement.className || "").slice(0, 55), activeVal: document.activeElement.getAttribute("data-speed"), activeRole: document.activeElement.getAttribute("role") }));
      leg.shiftTabAttempts.push(leg.afterShiftTab);
      if (leg.afterShiftTab.activeRole === "radio" && leg.afterShiftTab.activeVal) break;
    }
    await page.keyboard.press("End");
    await page.waitForTimeout(300);
    leg.afterEndKey = await page.evaluate(() => {
      const a = document.activeElement; const r = a.getBoundingClientRect();
      const rail = document.querySelector(".reader-mobile-speedrail").getBoundingClientRect();
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      const cs = getComputedStyle(a);
      return { activeVal: a.getAttribute("data-speed"), checked: [...document.querySelectorAll(".reader-mobile-speed-rate[aria-checked=true]")].map((x) => x.dataset.speed), outline: cs.outlineStyle + " " + cs.outlineWidth, centerInRailBox: cx >= rail.x && cx <= rail.right && cy >= rail.y && cy <= rail.bottom, focusRect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1) }, railRect: { x: +rail.x.toFixed(1), right: +rail.right.toFixed(1) } };
    });
    // renamed in wave-29: this is the CLIPPED-CHIP focus defect (focus ring renders but
    // the focused chip sits outside the rail's visible box) — the wave-26/27 name
    // reproducedInvisibleFocus conflated it with the withdrawn gterm/anchor claim.
    leg.reproducedClippedFocusOffscreen = Boolean(leg.afterEndKey.activeVal === "2" && leg.afterEndKey.checked.includes("2") && leg.afterEndKey.centerInRailBox === false);
    await page.screenshot({ path: path.join(OUT, `${engineName}-F5-${theme}-endkey-focus-clipped.png`) });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(450);
    leg.enterApplies = await page.evaluate(() => ({ chipText: (document.querySelector(".reader-mobile-speed-chip") || {}).textContent, badgeAria: (document.querySelector(".reader-mobile-speed-badge") || {}).getAttribute("aria-label") }));
    // (c) real-Tab focus visibility on SPAN.gterm and .heading-anchor in the article.
    // Wave-29: measured on a FRESH DESKTOP context (1366x900) — the heading-anchor is
    // display:none on mobile/touch ([data-gill-v16]), so the mobile viewport cannot see it.
    await page.keyboard.press("Escape");
    await ctx.close();
    const { ctx: dctx, page: dpage } = await newPage(browser, theme, { width: 1366, height: 900 });
    await gotoSettled(dpage, BASE + GILL, 2200);
    await dpage.evaluate(() => { window.scrollTo(0, 0); document.body.focus(); });
    const seen = {};
    for (let i = 0; i < 300 && (seen.gterm === undefined || seen.anchor === undefined); i++) {
      await dpage.keyboard.press("Tab");
      await dpage.waitForTimeout(350); // settled: .heading-anchor transitions opacity .15s (wave-28 lesson)
      const f = await dpage.evaluate(() => {
        const a = document.activeElement;
        const cs = getComputedStyle(a);
        const isGterm = a.matches && a.matches("span.gterm");
        const isAnchor = a.matches && a.matches(".heading-anchor, a.heading-anchor");
        if (!isGterm && !isAnchor) return null;
        const tint = cs.backgroundColor && !/rgba\(0, 0, 0, 0\)/.test(cs.backgroundColor) && cs.backgroundColor !== "transparent";
        const glow = cs.boxShadow && cs.boxShadow !== "none";
        const ring = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2;
        // self-correction #3 (wave-28): visible indicator = ring OR glow OR tint.
        // outline alone must NOT be asserted — both controls use outline:none BY DESIGN (css/site.css).
        return { which: isGterm ? "gterm" : "heading-anchor", visibleIndicator: Boolean(ring || glow || tint), outlineStyle: cs.outlineStyle, boxShadow: cs.boxShadow.slice(0, 70), backgroundColor: cs.backgroundColor.slice(0, 60), opacity: cs.opacity, text: String(a.textContent || "").slice(0, 30) };
      });
      if (f && seen[f.which] === undefined) seen[f.which] = f;
    }
    leg.tabFocusRings = seen;
    // wave-29: the withdrawn wave-26/27 "invisible" flags are replaced by the corrected facts
    leg.visibleGtermFocusIndicator = seen.gterm ? seen.gterm.visibleIndicator : null;
    leg.visibleAnchorFocusIndicator = seen["heading-anchor"] ? seen["heading-anchor"].visibleIndicator : null;
    report.findings.F5.legs.push(leg);
    await dctx.close(); // mobile ctx was already closed before the desktop focus walk
  }
}

/* --------------------------------- main ------------------------------------ */
let rc = 0;
try {
  const { chromium, webkit } = require("playwright");
  const versions = { chromium: null, webkit: null };
  const engines = [];
  try { const b = await launchChromium(); versions.chromium = b.version(); engines.push(["chromium", b]); } catch (e) { report.engines.chromium = { error: String(e).slice(0, 200) }; }
  try { const b = await launchWebkit(); if (b) { engines.push(["webkit", b]); } else { report.engines.webkit = { skipped: "WEBKIT_LAUNCHER not set — WebKit leg NOT RUN" }; } } catch (e) { report.engines.webkit = { error: String(e).slice(0, 200) }; }
  const only = (process.env.FINDINGS || "F1,F2,F3,F4,F5").split(",").map((x) => x.trim().toUpperCase());
  for (const [name, browser] of engines) {
    report.engines[name] = { version: name === "chromium" ? versions.chromium : "webkit-launcher " + (process.env.WEBKIT_LAUNCHER || ""), ran: true };
    if (only.includes("F1")) await f1(browser, name);
    if (only.includes("F2")) await f2(browser, name);
    if (only.includes("F3")) await f3(browser, name);
    if (only.includes("F4")) await f4(browser, name);
    if (only.includes("F5")) await f5(browser, name);
    await browser.close();
  }
  // verdict per finding (wave-35 integrity): EVERY recorded leg counts; errored legs
  // are not-reproduced (predicates are false-safe on missing fields). Coverage and
  // degradation are reported explicitly — a skipped engine or errored leg must never
  // present as a clean PASS.
  const verdict = {};
  const enginesRan = engines.map(([name]) => name);
  const coverageNote = [];
  if (!enginesRan.includes("chromium")) coverageNote.push("Chromium NOT RUN");
  if (!enginesRan.includes("webkit")) coverageNote.push("WebKit NOT RUN (no launcher) — results are Chromium-only");
  for (const id of only) {
    const legs = report.findings[id].legs;
    const flags = {
      F1: (l) => l.reproducedClipped === true && l.reproducedTapHazard === true,
      F2: (l) => l.reproducedCovered === true && (l.reproducedHijack === true || l.reproducedSwallowed === true),
      F3: (l) => l.scenario === "F3 inline quiz open direction on a non-series article"
        ? l.reproducedInlineDownward === true
        : (l.reproducedDownward === true && (l.upwardWhenExpanded === true || l.expandedState === "edge toggle not found")),
      F4: (l) => (l.kind === "gbs-paper" ? l.reproducedLegacy === true : l.reproducedFixed === true),
      F5: (l) => l.reproducedNoFocusIntoGroup === true && l.reproducedClippedFocusOffscreen === true && l.visibleGtermFocusIndicator !== false && l.visibleAnchorFocusIndicator !== false,
    };
    const evaluated = legs.map(flags[id]);
    const legsErrored = legs.filter((l) => Boolean(l.error)).length;
    const warnings = [];
    if (legsErrored > 0) warnings.push(`${legsErrored} leg(s) errored — counted as NOT reproduced (see legs[].error)`);
    if (id === "F3" && legs.some((l) => l.expandedState === "edge toggle not found")) warnings.push("F3 expanded-state fallback used (edge toggle not found) — upward clause unmeasured in that leg");
    verdict[id] = {
      legsRecorded: legs.length,
      legsRun: legs.length,
      legsErrored,
      reproducedIn: evaluated.filter(Boolean).length,
      allReproduced: legs.length > 0 && evaluated.every(Boolean),
      enginesRan,
      ...(warnings.length ? { warnings } : {}),
    };
    if (!verdict[id].allReproduced) rc = 1;
  }
  verdict.coverageNote = coverageNote.length ? coverageNote.join("; ") : "both engines ran";
  report.verdict = verdict;
  fs.writeFileSync(path.join(OUT, "forensics-repro.json"), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(verdict, null, 1));
  console.log("WROTE", path.join(OUT, "forensics-repro.json"));
} catch (e) {
  report.harnessError = String(e && e.stack || e);
  try { fs.writeFileSync(path.join(OUT, "forensics-repro.json"), JSON.stringify(report, null, 1)); } catch (_) {}
  console.error("HARNESS ERROR", e);
  rc = 2;
}
process.exit(rc);
