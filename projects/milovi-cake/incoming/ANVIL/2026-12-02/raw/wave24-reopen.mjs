/* ANVIL wave 24 probe 6 — after a choice is made, can the visitor reopen the consent wall?
   SOURCE says the answer is route-dependent:
     js/consent-analytics.js:28-30   isMobileApp() = mobileMq.matches && (#mcNav || #mcSheet)
     js/consent-analytics.js:277-282 renderFooterTrigger() REMOVES the footer button
                                     ("Настройки конфиденциальности", aria-controls=mc-consent-dialog)
                                     whenever isMobileApp() is true
     js/consent-analytics.js:259-264 syncFooterPolicyLink() additionally HIDES the footer's /privacy/
                                     link (hidden + aria-hidden + tabindex=-1 + display:none !important)
                                     on those same mobile pages
   So on a phone-width page that carries the 2026 nav shell, both the reopen control and the policy
   link may be gone at once. This probe measures that per route, in the state where it matters:
   consent already given/denied and the wall closed (a returning visitor). For each route it records
   the shell markers, the trigger, the footer policy link, and a document-wide census of anything
   that could reopen the dialog (aria-controls, data attributes, class, or visible text), so a
   "no way to reopen" claim is a measured absence over a named candidate set, not an inference.
   A first-visit pass (wall open) is recorded too, for contrast.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-reopen.mjs            */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-reopen.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const ROUTES = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url))).rows.map((r) => r.path);

const SCAN = `(() => {
  const vis = (e) => { if (!e) return false; const s = getComputedStyle(e);
    if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return false;
    const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const rec = (e) => { if (!e) return null; const b = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return { tag: e.tagName, text: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40),
      rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)],
      display: s.display, minHeight: s.minHeight, hiddenAttr: e.hidden,
      ariaHidden: e.getAttribute("aria-hidden"), tabindex: e.getAttribute("tabindex") }; };
  const txt = (e) => (e.innerText || "").replace(/\\s+/g, " ").trim();
  const RE = /настройк|конфиденциальн|cookie|куки|аналитик|согласие|privacy/i;
  const cands = [];
  document.querySelectorAll("button, a, [role=button], [onclick], [aria-controls], [data-consent-open]")
    .forEach((e) => {
      const inDialog = !!e.closest(".mc-consent-overlay");
      const byAttr = (e.getAttribute("aria-controls") || "").includes("mc-consent-dialog") ||
        e.hasAttribute("data-consent-open") || /mc-consent-trigger/.test(String(e.className || ""));
      if ((byAttr || (!inDialog && RE.test(txt(e)))) && !inDialog) {
        cands.push(Object.assign(rec(e), { byAttr, visible: vis(e),
          cls: String(e.className || "").slice(0, 40) }));
      }
    });
  return { wallOpen: document.body.classList.contains("mc-consent-open"),
    dialogPresent: !!document.querySelector(".mc-consent-dialog"),
    mobileMq: window.matchMedia("(max-width: 768px)").matches,
    mcNav: !!document.getElementById("mcNav"), mcSheet: !!document.getElementById("mcSheet"),
    isMobileApp: window.matchMedia("(max-width: 768px)").matches &&
      !!(document.getElementById("mcNav") || document.getElementById("mcSheet")),
    trigger: rec(document.querySelector(".mc-consent-trigger")),
    triggerVisible: vis(document.querySelector(".mc-consent-trigger")),
    policyLinks: [].slice.call(document.querySelectorAll('a[href="/privacy/"], a[href="/privacy"]'))
      .map((a) => Object.assign(rec(a), { visible: vis(a), inFooter: !!a.closest("footer, .site-footer") })),
    candidates: cands,
    visibleCandidates: cands.filter((c) => c.visible).length };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-reopen.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(),
  states: { returning: "consent pre-written (granted) so the wall stays closed",
    firstVisit: "consent untouched, wall open" },
  candidateRule: "outside the overlay AND (aria-controls=mc-consent-dialog | data-consent-open | class mc-consent-trigger | visible text matching /настройк|конфиденциальн|cookie|куки|аналитик|согласие|privacy/i)" },
  rows: [] };

for (const route of ROUTES) {
  const row = { route };
  for (const state of ["returning", "firstVisit"]) {
    const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
    if (state === "returning") {
      await ctx.addInitScript(`(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","granted");}catch(e){}})()`);
    }
    const page = await ctx.newPage();
    try {
      await page.goto(BASE + route, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      row[state] = await page.evaluate(SCAN);
    } catch (e) { row[state] = { error: String(e).slice(0, 120) }; }
    await ctx.close();
  }
  R.rows.push(row);
}
await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
const noTrig = R.rows.filter((r) => r.returning && !r.returning.trigger);
const noCand = R.rows.filter((r) => r.returning && r.returning.visibleCandidates === 0);
console.log("wrote", OUT, "| rows:", R.rows.length,
  "| returning: no trigger:", noTrig.length, "| no visible reopen candidate:", noCand.length);
console.log("  no-candidate routes:", noCand.map((r) => r.route).join(" "));
