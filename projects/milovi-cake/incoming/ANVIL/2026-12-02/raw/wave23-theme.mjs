/* ANVIL wave 23 probe 1 — the theme sources, measured end to end.
   Adjudicates PROBIT WAVE16b («three theme sources that never talk to each other»).
   Part A  the OS x stored-value matrix on 4 routes (PROBIT measured / only, and did not
           test the dark palette on /prigorody/ - the one file carrying a root inline style)
   Part B  the toggle's RUNTIME behaviour, which PROBIT did not test: what a click does to
           data-theme, localStorage, the label, aria-pressed and the chrome
   Part C  main.js:32-33's chrome-sync, proven dead and then proven live (its selector
           targets a media-less theme-color meta; the census says 0 files have one)
   Part D  the root inline style ablated FOR THEME (wave 22 ablated the same attribute for
           SCROLL and found it inert - two questions, two answers)
   Consent is left unset everywhere: the real first visit, wall open. A tap at (195,100)
   dismisses it (wave 22: 8/8 routes) so the toggle can be reached by a real gesture.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave23-theme.mjs
   Out: $OUT (default /tmp/arena-browser/out-w23-theme.json)                            */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w23-theme.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const ROUTES = ["/", "/prigorody/", "/prigorody/murino/", "/certificates/"];

/* one page-state snapshot: every theme signal the site exposes, read together */
const SNAP = `(() => {
  const root = document.documentElement, cs = getComputedStyle(root);
  const body = document.body, bs = body ? getComputedStyle(body) : null;
  const rect = (e) => { if (!e) return null; const b = e.getBoundingClientRect();
    return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const attrs = (e) => e ? { label: e.getAttribute("aria-label"), title: e.getAttribute("title"),
    pressed: e.getAttribute("aria-pressed"), rect: rect(e),
    visible: e.checkVisibility ? e.checkVisibility() : null,
    pointerEvents: getComputedStyle(e).pointerEvents } : null;
  const head = document.getElementById("themeToggleBtn");
  const lp = document.querySelector(".lp-theme-toggle");
  const metas = [].slice.call(document.querySelectorAll('meta[name="theme-color"]'))
    .map((m) => ({ content: m.getAttribute("content"), media: m.getAttribute("media") || null }));
  const af = document.getElementById("anti-fouc");
  let stored = "ERR"; try { stored = localStorage.getItem("mc_theme"); } catch (e) {}
  return {
    dataTheme: root.getAttribute("data-theme"),
    rootInlineStyle: root.getAttribute("style") || "(none)",
    rootBg: cs.backgroundColor, rootColor: cs.color, rootColorScheme: cs.colorScheme,
    bodyBg: bs ? bs.backgroundColor : null,
    stored,
    metas,
    medialessMeta: !!document.querySelector('meta[name="theme-color"]:not([media])'),
    headBtn: attrs(head), lpBtn: attrs(lp),
    themeOpts: [].slice.call(document.querySelectorAll("[data-theme-set]"))
      .map((o) => ({ set: o.getAttribute("data-theme-set"), pressed: o.getAttribute("aria-pressed") })),
    fnToggleTheme: typeof window.toggleTheme,
    fnSetTheme: typeof window.setTheme,
    fnSyncThemeControls: typeof window.syncThemeControls,
    antiFoucBlock: af ? (af.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 220) : null,
    consentOpen: body ? body.classList.contains("mc-consent-open") : null,
    docH: document.documentElement.scrollHeight
  };
})()`;

/* what a real gesture at the button's centre would actually land on */
const HIT = (x, y) => `(() => { const e = document.elementFromPoint(${x},${y});
  return e ? { tag: e.tagName, id: e.id || "", cls: String(e.className || "").slice(0, 48) } : null; })()`;

async function ctxFor(browser, os, stored) {
  const c = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true, colorScheme: os });
  const seed = stored === null
    ? `try{localStorage.removeItem("mc_theme");}catch(e){}`
    : `try{localStorage.setItem("mc_theme",${JSON.stringify(stored)});}catch(e){}`;
  /* NOTE: wave 22's shared lib seeded mc_theme="light" into EVERY context, so wave 22 never
     observed a dark render. Wave 23 uses its own factory and treats the key as a variable. */
  await c.addInitScript(`(()=>{${seed}})()`);
  return c;
}

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave23-theme.mjs", base: BASE, viewport: VP, generated: new Date().toISOString() },
  A: [], B: [], C: [], D: [] };

/* ── PART A: the matrix. 4 routes x 2 OS schemes x 3 stored values = 24 cells ───────── */
for (const route of ROUTES) {
  for (const os of ["light", "dark"]) {
    for (const stored of [null, "light", "dark"]) {
      const ctx = await ctxFor(browser, os, stored);
      const page = await ctx.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(String(e.message).slice(0, 120)));
      await page.goto(BASE + route, { waitUntil: "load" });
      await page.waitForTimeout(900);
      const snap = await page.evaluate(SNAP);
      /* the label must come AFTER the snapshot spread: snap carries its own raw `stored` */
      R.A.push({ route, os, ...snap, stored: stored === null ? "(absent)" : stored, pageErrors: errs });
      await ctx.close();
    }
  }
}

/* ── PART B: what a click on the toggle actually does. 3 implementations ─────────────── */
for (const route of ["/", "/prigorody/", "/certificates/"]) {
  const ctx = await ctxFor(browser, "light", null);
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message).slice(0, 160)));
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(900);
  const steps = [];
  const sel = route === "/certificates/" ? ".lp-theme-toggle" : "#themeToggleBtn";
  const snapAt = async (label) => {
    const s = await page.evaluate(SNAP);
    steps.push({ step: label, dataTheme: s.dataTheme, stored: s.stored, rootBg: s.rootBg,
      bodyBg: s.bodyBg, rootColorScheme: s.rootColorScheme,
      headLabel: s.headBtn ? s.headBtn.label : null,
      headPressed: s.headBtn ? s.headBtn.pressed : null,
      lpLabel: s.lpBtn ? s.lpBtn.label : null, lpPressed: s.lpBtn ? s.lpBtn.pressed : null,
      themeOpts: s.themeOpts, metas: s.metas, medialessMeta: s.medialessMeta,
      consentOpen: s.consentOpen, pageErrors: errs.slice() });
    return s;
  };
  let s = await snapAt("B0 as loaded, consent wall open");
  /* where would a gesture at the button's centre land, with the wall open? */
  const r0 = s.headBtn ? s.headBtn.rect : s.lpBtn.rect;
  const cx = r0.x + Math.round(r0.w / 2), cy = r0.y + Math.round(r0.h / 2);
  steps.push({ step: "B1 hit-test at the button centre, wall open", centre: [cx, cy],
    hit: await page.evaluate(HIT(cx, cy)) });
  await page.touchscreen.tap(cx, cy);
  await page.waitForTimeout(500);
  await snapAt("B2 after a real tap on the button, wall still open");
  /* dismiss the wall the way wave 22 proved works, then reach the button for real */
  await page.touchscreen.tap(195, 100);
  await page.waitForTimeout(700);
  s = await snapAt("B3 after dismissing the wall at (195,100)");
  const r1 = s.headBtn ? s.headBtn.rect : s.lpBtn.rect;
  const dx = r1.x + Math.round(r1.w / 2), dy = r1.y + Math.round(r1.h / 2);
  steps.push({ step: "B4 hit-test at the button centre, wall dismissed", centre: [dx, dy],
    hit: await page.evaluate(HIT(dx, dy)) });
  await page.touchscreen.tap(dx, dy);
  await page.waitForTimeout(600);
  await snapAt("B5 after the first real click on the toggle");
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(900);
  await snapAt("B6 after reload (does the choice persist, and is the label honest now?)");
  const s6 = await page.evaluate(SNAP);
  const r6 = s6.headBtn ? s6.headBtn.rect : s6.lpBtn.rect;
  await page.touchscreen.tap(r6.x + Math.round(r6.w / 2), r6.y + Math.round(r6.h / 2));
  await page.waitForTimeout(600);
  await snapAt("B7 after clicking again (back the other way)");
  R.B.push({ route, selector: sel, steps });
  await ctx.close();
}

/* ── PART C: main.js:32-33's chrome-sync — dead as shipped, live once its target exists ─ */
{
  const ctx = await ctxFor(browser, "dark", "dark");
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(900);
  const c = {};
  c.asShipped = await page.evaluate(`(() => ({
    selectorMatches: !!document.querySelector('meta[name="theme-color"]:not([media])'),
    metas: [].slice.call(document.querySelectorAll('meta[name="theme-color"]'))
      .map((m) => ({ content: m.getAttribute("content"), media: m.getAttribute("media") || null })),
    syncIsAFunction: typeof window.syncThemeControls }))()`);
  /* inject the one element the shipped sync looks for, then call the product's own function */
  c.afterInject = await page.evaluate(`(() => {
    const m = document.createElement("meta");
    m.setAttribute("name", "theme-color"); m.setAttribute("content", "#000000");
    document.head.appendChild(m);
    window.syncThemeControls();
    return { injectedContent: m.getAttribute("content"),
      dataTheme: document.documentElement.getAttribute("data-theme"),
      headLabel: (document.getElementById("themeToggleBtn") || {}).getAttribute
        ? document.getElementById("themeToggleBtn").getAttribute("aria-label") : null,
      pressed: [].slice.call(document.querySelectorAll("[data-theme-set]"))
        .map((o) => o.getAttribute("data-theme-set") + "=" + o.getAttribute("aria-pressed")) };
  })()`);
  c.afterSetThemeLight = await page.evaluate(`(() => { window.setTheme("light");
    const m = document.querySelector('meta[name="theme-color"]:not([media])');
    return { injectedContent: m.getAttribute("content"),
      dataTheme: document.documentElement.getAttribute("data-theme"),
      headLabel: document.getElementById("themeToggleBtn").getAttribute("aria-label"),
      shippedMetasUnchanged: [].slice.call(document.querySelectorAll('meta[name="theme-color"][media]'))
        .map((x) => x.getAttribute("content") + "@" + x.getAttribute("media")) }; })()`);
  c.afterSetThemeDark = await page.evaluate(`(() => { window.setTheme("dark");
    return { injectedContent: document.querySelector('meta[name="theme-color"]:not([media])')
        .getAttribute("content"),
      headLabel: document.getElementById("themeToggleBtn").getAttribute("aria-label") }; })()`);
  R.C.push(c);
  await ctx.close();
}

/* ── PART D: the root inline style ablated FOR THEME, on the only route that has it ───── */
for (const route of ["/prigorody/", "/prigorody/murino/"]) {
  const ctx = await ctxFor(browser, "dark", "dark");
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(900);
  const d = { route };
  d.asShipped = await page.evaluate(`(() => { const r = document.documentElement, cs = getComputedStyle(r);
    return { dataTheme: r.getAttribute("data-theme"), inlineStyle: r.getAttribute("style") || "(none)",
      rootBg: cs.backgroundColor, rootColorScheme: cs.colorScheme,
      bodyBg: getComputedStyle(document.body).backgroundColor }; })()`);
  d.inlineStyleRemoved = await page.evaluate(`(() => { document.documentElement.removeAttribute("style");
    const cs = getComputedStyle(document.documentElement);
    return { rootBg: cs.backgroundColor, rootColorScheme: cs.colorScheme,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      dataThemeStill: document.documentElement.getAttribute("data-theme") }; })()`);
  d.restoredThenDarkVars = await page.evaluate(`(() => { const r = document.documentElement;
    r.setAttribute("style", "background:#f5f0e8;color-scheme:light");
    const cs = getComputedStyle(r);
    /* the same page's own anti-fouc dark rule, for comparison */
    let antiFoucDark = null;
    for (const sh of document.styleSheets) { try { for (const rl of sh.cssRules) {
      if (rl.selectorText === 'html[data-theme="dark"]') antiFoucDark = rl.style.cssText; } } catch (e) {} }
    return { rootBgWithInline: cs.backgroundColor, rootColorSchemeWithInline: cs.colorScheme,
      antiFoucDarkRule: antiFoucDark }; })()`);
  R.D.push(d);
  await ctx.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log("wrote", OUT, "| A cells:", R.A.length, "| B routes:", R.B.length,
  "| C:", R.C.length, "| D:", R.D.length);
