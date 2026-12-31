/* ANVIL wave 24 probe 5 — ablation: is `mc-2026.css` really what makes the consent box 470 px tall
   on the 16 routes that load it, and is that height really what decides the y=700 tap?
   Probe 4 established the correlation (h=470 <=> mc-2026.css live, 16/16 both ways) and the
   arithmetic (424 + 46 = 470, where 46 px is exactly the padding delta 18 top + 28 bottom).
   Correlation over routes is not causation, so this probe mutates one route in both directions:
     A  on `/` (470 px, loads mc-2026): disable the mc-2026 stylesheet in the live CSSOM
        -> expected box 424 px, padding 30px/20px, deny button moves 687..737 -> 715..765,
           and a real tap at (195,700) must then STOP dismissing.
     B  on `/bento-torty/` (433 px, no mc-2026): inject the single rule
        `section:not(.calc-result-expandable){padding:48px 20px !important}`
        -> expected padding 48px/48px and the deny button to move up by 18 px.
   Every cell asserts inside itself that a computed value actually changed, so a no-op mutation
   cannot be reported as a result. Settling waits are 2500 ms (wave 23's lesson: CSS transitions
   are in flight at 200 ms) and the running-animation count is recorded.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-ablate.mjs            */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-ablate.json";
const SHOTS = process.env.SHOTS || "/tmp/arena-browser";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };

const GEO = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect();
    return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height) }; };
  const d = document.querySelector(".mc-consent-dialog");
  const s = getComputedStyle(d);
  const deny = d.querySelector(".mc-consent-button--deny") || d.querySelectorAll("button")[1];
  return { dialog: r(d), padding: [s.paddingTop, s.paddingBottom], tag: d.tagName,
    deny: r(deny), denyLabel: deny ? deny.innerText.replace(/\\s+/g, " ").trim() : null,
    hit700: (() => { const e = document.elementFromPoint(195, 700);
      return e ? e.tagName + "." + String(e.className || "").split(" ")[0] : null; })(),
    consentOpen: document.body.classList.contains("mc-consent-open"),
    animsPage: document.getAnimations().length,
    animsInDialog: document.getAnimations().filter((a) => {
      try { return a.effect && a.effect.target && d.contains(a.effect.target); } catch (e) { return false; }
    }).length,
    dialogTransitionProps: s.transitionProperty };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-ablate.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(), settleMs: 2500 }, cells: [] };

async function open(route) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  return { ctx, page };
}

/* ---- cell A: disable mc-2026 on `/` ---- */
{
  const { ctx, page } = await open("/");
  const before = await page.evaluate(GEO);
  await page.screenshot({ path: SHOTS + "/w24-abl-home-mc2026-on-390.png" });
  const mutated = await page.evaluate(`(() => {
    let n = 0;
    for (const sh of document.styleSheets) {
      if (sh.href && /mc-2026\\.css/.test(sh.href)) { sh.disabled = true; n++; }
    }
    return n;
  })()`);
  await page.waitForTimeout(2500);
  const after = await page.evaluate(GEO);
  await page.screenshot({ path: SHOTS + "/w24-abl-home-mc2026-off-390.png" });
  /* the tap that dismisses before the mutation must stop dismissing after it */
  const ctx2 = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  const p2 = await ctx2.newPage();
  await p2.goto(BASE + "/", { waitUntil: "load" }); await p2.waitForTimeout(2500);
  await p2.evaluate(`(() => { for (const sh of document.styleSheets)
      if (sh.href && /mc-2026\\.css/.test(sh.href)) sh.disabled = true; })()`);
  await p2.waitForTimeout(600);
  const openBefore = await p2.evaluate(`document.body.classList.contains("mc-consent-open")`);
  await p2.touchscreen.tap(195, 700);
  await p2.waitForTimeout(900);
  const openAfter = await p2.evaluate(`document.body.classList.contains("mc-consent-open")`);
  await ctx2.close();
  const cell = { id: "A-disable-mc2026-on-/", route: "/", mutatedSheets: mutated,
    before, after, tapAfterMutation: { consentOpenBefore: openBefore, consentOpenAfter: openAfter,
      dismissed: openBefore && !openAfter }, error: null };
  cell.assert = {
    mutationTookEffect: mutated === 1 && after.padding[0] !== before.padding[0],
    boxShrankTo424: after.dialog.h === 424,
    paddingBackToBase: after.padding[0] === "30px" && after.padding[1] === "20px",
    denyMovedDown: after.deny.top > before.deny.top,
    tapNoLongerDismisses: cell.tapAfterMutation.dismissed === false,
    /* page-wide animation counts are meaningless here: the homepage runs 28-46 shimmer/breathe
       animations on unrelated elements. What must be settled is the dialog's own box. */
    noAnimationInsideDialog: before.animsInDialog === 0 && after.animsInDialog === 0,
    hitFlippedFromButtonToSection: before.hit700.startsWith("BUTTON") && after.hit700.startsWith("SECTION"),
  };
  R.cells.push(cell); await ctx.close();
}

/* ---- cell B: inject the blanket section rule on /bento-torty/ ---- */
{
  const { ctx, page } = await open("/bento-torty/");
  const before = await page.evaluate(GEO);
  const mutated = await page.evaluate(`(() => {
    const st = document.createElement("style");
    st.id = "anvil-w24-injected";
    st.textContent = "@media (max-width:768px){section:not(.calc-result-expandable){padding:48px 20px !important;}}";
    document.head.appendChild(st);
    return document.querySelectorAll("#anvil-w24-injected").length;
  })()`);
  await page.waitForTimeout(2500);
  const after = await page.evaluate(GEO);
  const cell = { id: "B-inject-section-rule-on-/bento-torty/", route: "/bento-torty/",
    injected: mutated, before, after, error: null };
  cell.assert = {
    injectionPresent: mutated === 1,
    paddingBecame48: after.padding[0] === "48px" && after.padding[1] === "48px",
    boxGrew: after.dialog.h > before.dialog.h,
    denyMovedUp: after.deny.top < before.deny.top,
    elementIsSection: before.tag === "SECTION" && after.tag === "SECTION",
    noAnimationInsideDialog: before.animsInDialog === 0 && after.animsInDialog === 0,
    hitFlippedFromSectionToButton: before.hit700.startsWith("SECTION") && after.hit700.startsWith("BUTTON"),
    grewByExactly46: after.dialog.h - before.dialog.h === 46,
  };
  R.cells.push(cell); await ctx.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
for (const c of R.cells) {
  console.log(c.id, "| box", c.before.dialog.h, "->", c.after.dialog.h,
    "| animsInDialog", c.before.animsInDialog + "/" + c.after.animsInDialog,
    "| animsPage", c.before.animsPage + "/" + c.after.animsPage,
    "| padding", c.before.padding.join("/"), "->", c.after.padding.join("/"),
    "| denyTop", c.before.deny.top, "->", c.after.deny.top,
    "| asserts", Object.values(c.assert).filter(Boolean).length + "/" + Object.keys(c.assert).length);
}
console.log("wrote", OUT);
