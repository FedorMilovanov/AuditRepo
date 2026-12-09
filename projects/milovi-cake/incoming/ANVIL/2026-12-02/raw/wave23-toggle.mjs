/* ANVIL wave 23 probe 3 — the corrected toggle journey, and honest persistence.
   wave23-theme.mjs Part B carried TWO defects of ANVIL's own making, both disclosed here and
   re-measured rather than deleted:
     (1) on the 15 main.js routes at 390 px, #themeToggleBtn is 0x0 (checkVisibility false),
         so the tap at its "centre" landed at (0,0) and measured nothing; the control a
         390-px user actually has on / is the burger menu's [data-theme-set] pair.
     (2) addInitScript re-runs on EVERY navigation, so the reload step re-applied
         localStorage.removeItem("mc_theme") and destroyed the very persistence being tested;
         all three "does not persist" readings were ANVIL's harness, not the product.
   This probe: no mc_theme init script at all (the theme value can only come from a real
   click), the burger path on /, persistence re-tested on all three toggle implementations,
   and the head button's geometry at 390 vs 1440 to explain (1).
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave23-toggle.mjs      */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w23-toggle.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };

const SNAP = `(() => {
  const root = document.documentElement, cs = getComputedStyle(root);
  let stored = "ERR"; try { stored = localStorage.getItem("mc_theme"); } catch (e) {}
  const head = document.getElementById("themeToggleBtn");
  const hr = head ? head.getBoundingClientRect() : null;
  return { dataTheme: root.getAttribute("data-theme"), stored,
    rootBg: cs.backgroundColor, rootColorScheme: cs.colorScheme,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    head: head ? { label: head.getAttribute("aria-label"), pressed: head.getAttribute("aria-pressed"),
      rect: { x: Math.round(hr.x), y: Math.round(hr.y), w: Math.round(hr.w || hr.width),
        h: Math.round(hr.height) }, visible: head.checkVisibility ? head.checkVisibility() : null,
      display: getComputedStyle(head).display } : null,
    opts: [].slice.call(document.querySelectorAll("[data-theme-set]")).map((o) => ({
      set: o.getAttribute("data-theme-set"), pressed: o.getAttribute("aria-pressed"),
      rect: (() => { const b = o.getBoundingClientRect();
        return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; })(),
      visible: o.checkVisibility ? o.checkVisibility() : null })),
    menuOpen: (document.getElementById("mobileMenu") || {}).classList
      ? document.getElementById("mobileMenu").className : null,
    burgerExpanded: (document.getElementById("burgerBtn") || {}).getAttribute
      ? document.getElementById("burgerBtn").getAttribute("aria-expanded") : null,
    consentOpen: document.body.classList.contains("mc-consent-open") };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave23-toggle.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(),
  note: "no mc_theme init script anywhere in this probe: the stored value can only come from a real click" },
  journeys: [], headGeometry: [] };

/* the head button's geometry at the two widths, light theme, on the main.js family */
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, isMobile: w === 390,
    hasTouch: w === 390 });
  await ctx.addInitScript(`(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","granted");}catch(e){}})()`);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(900);
  R.headGeometry.push({ width: w, ...(await page.evaluate(SNAP)).head });
  await ctx.close();
}

/* journey 1: the homepage at 390 - the burger menu is the only reachable theme control */
async function journey(route, viaMenu) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message).slice(0, 140)));
  const steps = [];
  const rec = async (label, extra) => {
    const s = await page.evaluate(SNAP);
    steps.push(Object.assign({ step: label, errs: errs.slice() }, s, extra || {}));
    return s;
  };
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(900);
  await rec("T0 loaded, no stored theme anywhere");
  await page.touchscreen.tap(195, 100);            /* wave 22: dismisses the wall on 8/8 routes */
  await page.waitForTimeout(700);
  await rec("T1 wall dismissed");
  if (viaMenu) {
    const b = await page.evaluate(`(() => { const e = document.getElementById("burgerBtn");
      const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2),
        w: Math.round(r.width), h: Math.round(r.height) }; })()`);
    await page.touchscreen.tap(b.x, b.y);
    await page.waitForTimeout(700);
    await rec("T2 burger tapped", { burgerRect: b });
    const d = await page.evaluate(`(() => { const e = document.querySelector('[data-theme-set="dark"]');
      if (!e) return null; const r = e.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2),
        w: Math.round(r.width), h: Math.round(r.height) }; })()`);
    await page.touchscreen.tap(d.x, d.y);
    await page.waitForTimeout(600);
    await rec("T3 the mobile menu's DARK option tapped", { darkOptRect: d });
  } else {
    const t = await page.evaluate(`(() => { const e = document.getElementById("themeToggleBtn")
      || document.querySelector(".lp-theme-toggle");
      const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2),
        w: Math.round(r.width), h: Math.round(r.height), id: e.id || e.className }; })()`);
    await page.touchscreen.tap(t.x, t.y);
    await page.waitForTimeout(700);
    await rec("T3 the page's own theme button tapped", { btnRect: t });
  }
  await page.reload({ waitUntil: "load" });       /* NO init script: nothing can erase the choice */
  await page.waitForTimeout(1000);
  await rec("T4 after reload");
  await page.touchscreen.tap(195, 100);
  await page.waitForTimeout(600);
  await rec("T5 wall dismissed after reload");
  R.journeys.push({ route, viaMenu, steps });
  await ctx.close();
}

await journey("/", true);
await journey("/prigorody/", false);
await journey("/certificates/", false);

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log("wrote", OUT, "| journeys:", R.journeys.length, "| headGeometry:", R.headGeometry.length);
