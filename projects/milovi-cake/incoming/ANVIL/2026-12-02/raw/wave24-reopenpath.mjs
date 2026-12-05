/* ANVIL wave 24 probe 7 — the reopen path, route by route, demonstrated rather than assumed.
   SOURCE shows the product RELOCATES the consent control on phones instead of merely hiding it:
     css/v20-fixes.css:592-593   .site-footer .mc-consent-trigger, footer .mc-consent-trigger
                                 { display:none !important }        (inside the mobile block)
     css/v20-fixes.css:594-601   #mcSheet .mc-section--privacy / #mcSheet .mc-row-privacy
                                 { min-height:62px !important; ... } (the replacement's geometry)
     js/consent-analytics.js:355 creates <button class="mc-row mc-row-privacy" id="mcPrivacyRow"
                                 aria-haspopup="dialog" aria-controls="mc-consent-dialog">
     js/consent-analytics.js:277 renderFooterTrigger() removes the footer button when isMobileApp()
     js/nav.js:409/486/525       the sheet is opened by #mcMoreBtn ("Ещё")
   So the question is not "is the footer control hidden" (it is, by design, on every route that loads
   v20-fixes.css) but "does the replacement exist and work on that route". This probe answers it:
     A  on three shell routes: click #mcMoreBtn, assert the sheet actually opened (body dataset flag
        AND the row's visibility both change), measure #mcPrivacyRow, click it, assert the wall opens.
     E  census of #mcSheet / #mcPrivacyRow over ALL 17 shell routes (presence + row height).
     F  the two routes that load v20-fixes.css but have no shell (/call/, /certificates/): exhaustive
        census of every interactive element, so "no reopen control" is measured over the whole
        document and not over one selector.
     B2 /privacy/'s own «Открыть настройки аналитики» button must really open the wall.
     D  the visible footer triggers' heights (the routes that keep them).
   Every mutating cell asserts inside itself that the mutation changed a computed value or a flag.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-reopenpath.mjs        */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-reopenpath.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const SC = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url)));
const SHELL = SC.rows.filter((r) => r.load.hasNav).map((r) => r.path);

const WALL = `document.body.classList.contains("mc-consent-open")`;
const ROW = `(() => { const b = document.getElementById("mcPrivacyRow") ||
    document.querySelector(".mc-row-privacy");
  if (!b) return { found: false };
  const s = getComputedStyle(b), r = b.getBoundingClientRect();
  return { found: true, display: s.display, visibility: s.visibility, opacity: s.opacity,
    rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    visible: s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0" && r.width > 0 && r.height > 0,
    ariaControls: b.getAttribute("aria-controls"), ariaHaspopup: b.getAttribute("aria-haspopup"),
    text: (b.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40) }; })()`;
const DOCK = `(() => { const b = document.getElementById("mcMoreBtn");
  const n = document.getElementById("mcNav");
  const rec = (e) => { if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return { display: s.display, visibility: s.visibility, opacity: s.opacity,
      transform: s.transform.slice(0, 40), rect: [Math.round(r.x), Math.round(r.y),
      Math.round(r.width), Math.round(r.height)] }; };
  return { scrollY: Math.round(window.scrollY), bodyClasses: document.body.className.slice(0, 90),
    more: rec(b), nav: rec(n),
    moreVisible: !!b && (() => { const s = getComputedStyle(b), r = b.getBoundingClientRect();
      return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0" &&
        r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; })() }; })()`;

const SHEETSTATE = `(() => { const sh = document.getElementById("mcSheet");
  const s = sh ? getComputedStyle(sh) : null, r = sh ? sh.getBoundingClientRect() : null;
  return { sheetFlag: document.body.dataset.mcSheetOpen || null, sheetPresent: !!sh,
    sheetDisplay: s ? s.display : null, sheetOpacity: s ? s.opacity : null,
    sheetRect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
    moreExpanded: (document.getElementById("mcMoreBtn") || {}).getAttribute
      ? document.getElementById("mcMoreBtn").getAttribute("aria-expanded") : null }; })()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-reopenpath.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(), consent: "pre-written granted (returning visitor)",
  shellRoutes: SHELL.length }, cells: [] };

async function ctxFor(route) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  await ctx.addInitScript(`(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","granted");}catch(e){}})()`);
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(1400);
  return { ctx, page };
}

/* ---- A: the full reopen journey on three shell routes ---- */
for (const route of ["/", "/prigorody/murino/", "/meringue-roll/"]) {
  const { ctx, page } = await ctxFor(route);
  const cell = { id: "A-journey-" + route, route, error: null };
  try {
    cell.wallAtStart = await page.evaluate(WALL);
    cell.dockAtTop = await page.evaluate(DOCK);
    cell.sheetBefore = await page.evaluate(SHEETSTATE);
    cell.rowBefore = await page.evaluate(ROW);
    /* the dock that carries #mcMoreBtn is translated out at scrollY=0 (body.mc-dock-out), so the
       journey a real visitor walks is: scroll -> dock appears -> "Ещё" -> sheet -> privacy row */
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(1200);
    cell.dockAfterScroll = await page.evaluate(DOCK);
    await page.click("#mcMoreBtn", { timeout: 8000 });
    await page.waitForTimeout(1100);
    cell.sheetAfter = await page.evaluate(SHEETSTATE);
    cell.rowAfter = await page.evaluate(ROW);
    if (cell.rowAfter.found && cell.rowAfter.visible) {
      await page.click("#mcPrivacyRow, .mc-row-privacy", { timeout: 8000 });
      await page.waitForTimeout(1100);
    }
    cell.wallAfterRow = await page.evaluate(WALL);
    cell.assert = {
      wallClosedAtStart: cell.wallAtStart === false,
      moreButtonNotVisibleAtScrollTop: cell.dockAtTop.moreVisible === false,
      scrollRevealedTheDock: cell.dockAfterScroll.moreVisible === true &&
        JSON.stringify(cell.dockAtTop.more) !== JSON.stringify(cell.dockAfterScroll.more),
      sheetFlagFlipped: cell.sheetBefore.sheetFlag !== cell.sheetAfter.sheetFlag &&
        cell.sheetAfter.sheetFlag === "1",
      ariaExpandedFlipped: cell.sheetBefore.moreExpanded !== cell.sheetAfter.moreExpanded,
      rowInvisibleBeforeVisibleAfter: cell.rowBefore.found && !cell.rowBefore.visible &&
        cell.rowAfter.found && cell.rowAfter.visible,
      rowControlsTheDialog: cell.rowAfter.ariaControls === "mc-consent-dialog" &&
        cell.rowAfter.ariaHaspopup === "dialog",
      rowMeetsThe62pxTarget: cell.rowAfter.rect[3] >= 62,
      clickingTheRowOpensTheWall: cell.wallAfterRow === true,
    };
  } catch (e) { cell.error = String(e).slice(0, 200); }
  R.cells.push(cell); await ctx.close();
}

/* ---- E: census of the replacement over every shell route ---- */
{
  const cell = { id: "E-sheet-row-census", routes: [], error: null };
  for (const route of SHELL) {
    const { ctx, page } = await ctxFor(route);
    try {
      cell.routes.push(Object.assign({ route }, await page.evaluate(SHEETSTATE),
        { row: await page.evaluate(ROW),
          footerTrigger: await page.evaluate(`(() => { const t = document.querySelector(".mc-consent-trigger");
            if (!t) return null; const s = getComputedStyle(t);
            return { display: s.display, inFooter: !!t.closest("footer, .site-footer") }; })()`),
          v20: await page.evaluate(`!!document.querySelector('link[href*="v20-fixes.css"]')`) }));
    } catch (e) { cell.routes.push({ route, error: String(e).slice(0, 100) }); }
    await ctx.close();
  }
  cell.assert = {
    everyShellRouteHasTheSheet: cell.routes.every((r) => r.sheetPresent),
    everyShellRouteHasTheRow: cell.routes.every((r) => r.row && r.row.found),
    everyRowCarriesAriaControls: cell.routes.every((r) => r.row && r.row.ariaControls === "mc-consent-dialog"),
    everyFooterTriggerHiddenOrAbsent: cell.routes.every((r) => !r.footerTrigger || r.footerTrigger.display === "none"),
  };
  R.cells.push(cell);
}

/* ---- F: the two v20-fixes routes with no shell ---- */
for (const route of ["/call/", "/certificates/"]) {
  const { ctx, page } = await ctxFor(route);
  const cell = { id: "F-deadend-" + route, route, error: null };
  try {
    cell.sheet = await page.evaluate(SHEETSTATE);
    cell.row = await page.evaluate(ROW);
    cell.footerTrigger = await page.evaluate(`(() => { const t = document.querySelector(".mc-consent-trigger");
      if (!t) return null; const s = getComputedStyle(t), r = t.getBoundingClientRect();
      return { display: s.display, rect: [Math.round(r.width), Math.round(r.height)],
        inFooter: !!t.closest("footer, .site-footer"), text: (t.innerText || "").trim().slice(0, 40) }; })()`);
    cell.v20 = await page.evaluate(`!!document.querySelector('link[href*="v20-fixes.css"]')`);
    cell.footerHosts = await page.evaluate(`document.querySelectorAll("footer, .site-footer, .footer-bottom").length`);
    cell.interactive = await page.evaluate(`(() => { const out = [];
      document.querySelectorAll("button, a, input, select, textarea, [role=button], [onclick], [tabindex]")
        .forEach((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          out.push({ tag: e.tagName, text: (e.innerText || e.value || "").replace(/\\s+/g, " ").trim().slice(0, 40),
            href: e.getAttribute && e.getAttribute("href"), cls: String(e.className || "").slice(0, 40),
            ariaControls: e.getAttribute && e.getAttribute("aria-controls"),
            insideOverlay: !!e.closest(".mc-consent-overlay"),
            w: Math.round(r.width), h: Math.round(r.height), display: s.display }); });
      return out; })()`);
    const outside = cell.interactive.filter((e) => !e.insideOverlay);
    cell.reopenCandidates = outside.filter((e) =>
      (e.ariaControls || "").includes("mc-consent-dialog") || /mc-consent-trigger/.test(e.cls || "") ||
      /настройк|конфиденциальн|cookie|куки|аналитик/i.test(e.text || ""));
    cell.assert = {
      loadsV20Fixes: cell.v20 === true,
      noSheet: cell.sheet.sheetPresent === false,
      noSheetRow: cell.row.found === false,
      noVisibleReopenControlOutsideTheOverlay:
        cell.reopenCandidates.filter((e) => e.w > 0 && e.h > 0 && e.display !== "none").length === 0,
    };
  } catch (e) { cell.error = String(e).slice(0, 200); }
  R.cells.push(cell); await ctx.close();
}

/* ---- B2: /privacy/'s own button ---- */
{
  const { ctx, page } = await ctxFor("/privacy/");
  const cell = { id: "B2-privacy-own-button", route: "/privacy/", error: null };
  try {
    cell.before = await page.evaluate(WALL);
    cell.button = await page.evaluate(`(() => { const b = [].slice.call(document.querySelectorAll("button"))
        .find((x) => /Открыть настройки аналитики/.test(x.innerText || ""));
      if (!b) return null; const r = b.getBoundingClientRect();
      return { text: b.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height) }; })()`);
    if (cell.button) { await page.click("button:has-text('Открыть настройки аналитики')", { timeout: 8000 });
      await page.waitForTimeout(1000); }
    cell.after = await page.evaluate(WALL);
    cell.assert = { buttonFound: !!cell.button, wallClosedBefore: cell.before === false,
      clickingItOpensTheWall: cell.after === true };
  } catch (e) { cell.error = String(e).slice(0, 200); }
  R.cells.push(cell); await ctx.close();
}

/* ---- D: the routes that keep a visible footer trigger ---- */
{
  const cell = { id: "D-trigger-heights", routes: [], error: null };
  for (const route of ["/bento-torty/", "/otzyvy/", "/zakazat-tort-spb/", "/gallery/", "/svadebnye-torty/"]) {
    const { ctx, page } = await ctxFor(route);
    try {
      cell.routes.push({ route, trigger: await page.evaluate(`(() => {
        const b = document.querySelector(".mc-consent-trigger"); if (!b) return null;
        const r = b.getBoundingClientRect(), s = getComputedStyle(b);
        return { h: Math.round(r.height), w: Math.round(r.width), minHeight: s.minHeight,
          display: s.display, fontSize: s.fontSize, fontFamily: s.fontFamily.slice(0, 26) }; })()`),
        row: await page.evaluate(ROW) });
    } catch (e) { cell.routes.push({ route, error: String(e).slice(0, 100) }); }
    await ctx.close();
  }
  cell.assert = { allFiveFound: cell.routes.every((x) => x.trigger),
    noneHasASheetRow: cell.routes.every((x) => !x.row.found),
    heightsDiffer: new Set(cell.routes.map((x) => x.trigger.h)).size > 1,
    exactlyOneMeets44: cell.routes.filter((x) => x.trigger.h >= 44).length === 1 };
  R.cells.push(cell);
}

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
for (const c of R.cells) {
  const a = c.assert ? Object.entries(c.assert) : [];
  console.log(c.id, "| err:", (c.error || "none").slice(0, 70), "|",
    a.length ? a.map(([k, v]) => (v ? "ok" : "NO") + ":" + k).join(" ") : "-",
    "|", a.length ? a.filter(([, v]) => v).length + "/" + a.length : "");
}
console.log("wrote", OUT);
