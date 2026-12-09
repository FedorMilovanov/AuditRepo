/* ANVIL wave 23 probe 2 — why /prigorody/ keeps a cream root element in dark mode.
   wave23-theme.mjs Part D removed the root inline style attribute and color-scheme flipped
   to dark but the computed root background did NOT move off rgb(245,240,232), so the inline
   attribute is not the whole mechanism. This probe enumerates every CSS rule that matches
   <html> and declares background / color-scheme / --cream, in cascade order, per route, and
   re-enumerates after the inline attribute is removed - so the winning declaration is named
   rather than bounded. Also captures the dark render of the split pair as PNGs.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave23-rootbg.mjs       */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w23-rootbg.json";
const SHOTDIR = process.env.SHOTDIR || "/tmp/arena-browser";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const ROUTES = ["/", "/prigorody/", "/prigorody/murino/", "/certificates/"];

/* selectorText first, then recurse into grouping rules - the reverse order returns nothing */
const ENUM = `(() => {
  const out = [];
  const walk = (rules, sheet, cond, depth) => {
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (r.selectorText) {
        let m = false; try { m = document.documentElement.matches(r.selectorText); } catch (e) {}
        if (m) {
          const st = r.style;
          const bg = st.getPropertyValue("background") || st.getPropertyValue("background-color");
          const cs = st.getPropertyValue("color-scheme");
          const cream = st.getPropertyValue("--cream");
          if (bg || cs || cream) out.push({ sheet, cond: cond || "", idx: i, depth,
            sel: r.selectorText, bg: bg || "", bgImportant: (st.getPropertyPriority("background")
              || st.getPropertyPriority("background-color")) === "important",
            colorScheme: cs || "", cream: cream || "", cssText: st.cssText.slice(0, 150) });
        }
      }
      if (r.cssRules) walk(r.cssRules, sheet, (cond ? cond + " AND " : "") +
        (r.conditionText || r.cssText.slice(0, 40)), depth + 1);
    }
  };
  const sheets = [];
  for (let s = 0; s < document.styleSheets.length; s++) {
    const sh = document.styleSheets[s];
    const name = sh.href ? sh.href.split("/").pop().split("?")[0]
      : (sh.ownerNode && sh.ownerNode.id ? "#" + sh.ownerNode.id : "<inline style #" + s + ">");
    let n = -1, err = null;
    try { n = sh.cssRules.length; walk(sh.cssRules, name, "", 0); } catch (e) { err = String(e).slice(0, 80); }
    sheets.push({ order: s, name, rules: n, error: err });
  }
  const cs = getComputedStyle(document.documentElement);
  return { rootBg: cs.backgroundColor, rootColorScheme: cs.colorScheme,
    creamVar: cs.getPropertyValue("--cream").trim(),
    textVar: cs.getPropertyValue("--text").trim(),
    bodyBg: getComputedStyle(document.body).backgroundColor,
    inlineStyle: document.documentElement.getAttribute("style") || "(none)",
    sheets, matchingRules: out };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave23-rootbg.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString() }, routes: [], shots: [] };

for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true, colorScheme: "dark" });
  await ctx.addInitScript(`(()=>{try{localStorage.setItem("mc_theme","dark");}catch(e){}})()`);
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const before = await page.evaluate(ENUM);
  /* a CSS transition on background-color is in flight here: 200 ms returned an intermediate
     rgb(42,34,25) on the first run, which is neither the shipped nor the target colour. Settle
     it, and record the transition so the witness explains its own numbers. */
  const trans = await page.evaluate(`(() => { const cs = getComputedStyle(document.documentElement);
    return { property: cs.transitionProperty, duration: cs.transitionDuration,
      running: document.getAnimations().filter((a) => a.playState === "running").length }; })()`);
  await page.evaluate(`(() => { document.documentElement.removeAttribute("style"); })()`);
  await page.waitForTimeout(2500);
  const transAfter = await page.evaluate(`document.getAnimations().filter((a) => a.playState === "running").length`);
  const after = await page.evaluate(ENUM);
  const shot = SHOTDIR + "/w23-dark" + (route === "/" ? "-home" : route.replace(/\/$/, "").replace(/\//g, "-")) + "-390.png";
  /* the page as the user sees it, BEFORE the ablation, in a second context so nothing is mutated */
  const ctx2 = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true, colorScheme: "dark" });
  await ctx2.addInitScript(`(()=>{try{localStorage.setItem("mc_theme","dark");}catch(e){}})()`);
  const p2 = await ctx2.newPage();
  await p2.goto(BASE + route, { waitUntil: "load" });
  await p2.waitForTimeout(1000);
  await p2.screenshot({ path: shot });
  R.shots.push({ route, path: shot });
  await ctx2.close();
  R.routes.push({ route, asShipped: before, inlineStyleRemoved: after,
    transitionBeforeAblation: trans, animationsStillRunningAfterSettle: transAfter });
  await ctx.close();
}

await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log("wrote", OUT, "| routes:", R.routes.length, "| shots:", R.shots.length);
for (const r of R.routes) console.log("  " + r.route + "  rootBg " + r.asShipped.rootBg +
  " -> " + r.inlineStyleRemoved.rootBg + " | cs " + r.asShipped.rootColorScheme + " -> " +
  r.inlineStyleRemoved.rootColorScheme + " | running-anims " + r.animationsStillRunningAfterSettle);
