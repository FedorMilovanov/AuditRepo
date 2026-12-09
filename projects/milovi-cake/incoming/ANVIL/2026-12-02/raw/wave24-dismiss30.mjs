/* ANVIL wave 24 probe 1 — the dismissal census, extended from 8 routes to the whole population.
   Wave 22 measured 8 routes x 3 tap heights (24 cells): 19/24 taps dismiss, 0/24 change storage,
   and after a dismissal the wheel equals that route's granted wheel in 19/19. It also found a
   3-vs-5 asymmetry at y=700 and explained it as pure geometry (dialog box y=374 vs 336/411/420).
   This probe turns that explanation into a FALSIFIABLE prediction over all 30 routes:
       a tap at (195,700) dismisses  <=>  the dialog box's top edge sits at y ~ 374
   and extends both invariants (storage never changes; dismissal is the entire unlock) from the
   sample to the population, comparing every post-dismissal wheel against the SAME route's granted
   wheel recorded in raw/anvil-w22-scroll.json at the same anchor.
   Route list is read from that witness, so the population cannot drift from wave 22's.
   Consent left unset everywhere: the real first visit, wall open. No theme seed (irrelevant here).
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-dismiss30.mjs        */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-dismiss30.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const W22 = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url)));
const ROUTES = W22.rows.map((r) => r.path);
const HEIGHTS = [100, 200, 700];

const SNAP = (y) => `(() => {
  const at = (x, yy) => { const e = document.elementFromPoint(x, yy);
    return e ? { tag: e.tagName, id: e.id || "", cls: String(e.className || "").slice(0, 44) } : null; };
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect();
    return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const d = document.querySelector(".mc-consent-dialog");
  const o = document.querySelector(".mc-consent-overlay");
  let stored = "ERR"; try { stored = localStorage.getItem("milovi_analytics_consent_v1"); } catch (e) {}
  return { consentOpen: document.body.classList.contains("mc-consent-open"),
    dialog: r(d), overlay: r(o), hit: at(195, ${y}), stored,
    scrollY: Math.round(window.scrollY), docH: document.documentElement.scrollHeight };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-dismiss30.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(),
  population: "all 30 routes of raw/anvil-w22-scroll.json (33 built .html minus 2 verification stubs minus /404.html)" },
  cells: [] };

for (const route of ROUTES) {
  for (const y of HEIGHTS) {
    const cell = { route, y, error: null };
    let ctx = null;
    try {
      ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await page.goto(BASE + route, { waitUntil: "load" });
      await page.waitForTimeout(800);
      const before = await page.evaluate(SNAP(y));
      await page.touchscreen.tap(195, y);
      await page.waitForTimeout(550);
      const after = await page.evaluate(SNAP(y));
      cell.before = before; cell.after = after;
      cell.dismissed = before.consentOpen && !after.consentOpen;
      cell.storageChanged = before.stored !== after.stored;
      if (cell.dismissed) {
        /* the unlock check: one mouse wheel after the dismissal, compared later against this
           route's granted wheel in the wave-22 witness */
        const w0 = after.scrollY;
        await page.mouse.wheel(0, 600);
        await page.waitForTimeout(650);
        const w1 = await page.evaluate(`Math.round(window.scrollY)`);
        cell.wheelAfterDismissal = w1 - w0;
      } else if (before.consentOpen) {
        const w0 = after.scrollY;
        await page.mouse.wheel(0, 600);
        await page.waitForTimeout(650);
        const w1 = await page.evaluate(`Math.round(window.scrollY)`);
        cell.wheelWallStillOpen = w1 - w0;
      }
    } catch (e) {
      cell.error = String(e).slice(0, 160);
    }
    if (ctx) await ctx.close();
    R.cells.push(cell);
  }
}

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
const ok = R.cells.filter((c) => !c.error).length;
const dis = R.cells.filter((c) => c.dismissed).length;
const chg = R.cells.filter((c) => c.storageChanged).length;
console.log("wrote", OUT, "| cells:", R.cells.length, "clean:", ok, "dismissed:", dis, "storageChanged:", chg);
