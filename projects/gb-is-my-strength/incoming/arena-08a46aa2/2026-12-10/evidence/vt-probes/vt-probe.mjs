// View Transitions API probe for G09 semantic zoom (H-VT-SVG).
// Chromium-only; claims bounded to this engine. Run per ARENA_BROWSER_READINESS.
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";

const OUT = "/tmp/arena-browser/vt-probe-results.json";
const SHOT = process.env.VT_SHOT_DIR || "/tmp/arena-browser";
const results = { engine: "", version: "", tests: {} };

const SVG = (ids) => `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;font:14px sans-serif}
  svg{width:600px;height:200px;background:#eef}
  #a1{view-transition-name:vt-anchor}
  ${ids === "dup" ? "#d1,#d2{view-transition-name:vt-dup}" : ""}
  ::view-transition-group(vt-anchor){animation-duration:1s!important}
  ::view-transition-group(vt-dup){animation-duration:1s!important}
</style>
<svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
  <g id="a1" transform="translate(50,60)"><rect width="90" height="70" fill="#26a"/><text x="45" y="40" fill="#fff" text-anchor="middle">A1</text></g>
  ${ids === "dup" ? `<g id="d1" transform="translate(50,150)"><rect width="40" height="40" fill="#a26"/></g>
  <g id="d2" transform="translate(300,150)"><rect width="40" height="40" fill="#6a2"/></g>` : ""}
</svg>`;

const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({
  executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
results.engine = "chromium";
results.version = browser.version();

try {
  // ---------- T1+T2+T3: named SVG <g> morph, pairing, interpolation ----------
  {
    const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setContent(SVG("single"));
    const t = {};
    t.apiPresent = await page.evaluate(() => typeof document.startViewTransition === "function");
    t.mid = await page.evaluate(async () => {
      const g = document.getElementById("a1");
      const before = g.getBoundingClientRect().left;
      const p = document.startViewTransition(() => {
        g.setAttribute("transform", "translate(400,60)");
      });
      let ready = true;
      try { await p.ready; } catch (e) { ready = false; }
      await new Promise((r) => setTimeout(r, 500));
      const anims = document.getAnimations().map((a) => ({
        name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "",
        ct: a.currentTime,
      }));
      let groupTransform = null;
      try {
        groupTransform = getComputedStyle(document.documentElement, "::view-transition-group(vt-anchor)").transform;
      } catch (e) { groupTransform = "ERR:" + e.message; }
      const shot = null;
      await p.finished;
      const after = g.getBoundingClientRect().left;
      return { ready, before, after, anims, groupTransform };
    });
    // mid-transition screenshot with a fresh long transition
    await page.evaluate(() => {
      const g = document.getElementById("a1");
      g.setAttribute("transform", "translate(50,60)");
      const p = document.startViewTransition(() => g.setAttribute("transform", "translate(400,60)"));
      window.__vt = p;
    });
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${SHOT}/vt-mid-transition.png` });
    await page.evaluate(() => window.__vt && window.__vt.finished.catch(() => {}));
    t.screenshot = `${SHOT}/vt-mid-transition.png`;
    t.consoleErrors = errors;
    // assertions
    const namedGroupAnim = t.mid.anims.filter((a) => a.pseudo.includes("view-transition-group(vt-anchor)"));
    const pairAnim = t.mid.anims.filter((a) => a.pseudo.includes("view-transition-image-pair(vt-anchor)"));
    t.svgNameCaptured = namedGroupAnim.length + pairAnim.length > 0;
    // interpolation: parse translateX from group transform matrix at ~500ms (mid of 1s)
    const m = /matrix\(([-\d.]+),\s*[-\d.]+,\s*[-\d.]+,\s*[-\d.]+,\s*([-\d.]+),/.exec(t.mid.groupTransform || "");
    if (m) {
      const tx = parseFloat(m[2]);
      t.groupTxMid = tx;
      t.interpolated = tx > t.mid.before + 1 && tx < t.mid.after - 1;
    } else {
      t.groupTxMid = null;
      t.interpolated = false;
      t.transformRaw = t.mid.groupTransform;
    }
    t.anchorMoved = Math.abs(t.mid.after - t.mid.before) > 200;
    results.tests.T1_T2_T3_named_svg_morph = t;
    await page.close();
  }

  // ---------- T4: duplicate view-transition-name -> pair skipped ----------
  {
    const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setContent(SVG("dup"));
    const t = await page.evaluate(async () => {
      const d1 = document.getElementById("d1");
      const p = document.startViewTransition(() => {
        d1.setAttribute("transform", "translate(450,150)");
      });
      try { await p.ready; } catch (e) { /* skipped */ }
      await new Promise((r) => setTimeout(r, 300));
      const anims = document.getAnimations().map((a) => ({
        name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "",
      }));
      await p.finished.catch(() => {});
      return { anims };
    });
    t.dupGroupAnimCount = t.anims.filter((a) => a.pseudo.includes("view-transition-group(vt-dup)")).length;
    t.consoleErrors = errors;
    t.pairSkipped = t.dupGroupAnimCount === 0;
    results.tests.T4_duplicate_name = t;
    await page.close();
  }

  // ---------- T5a: reduced-motion, platform default (no custom CSS) ----------
  {
    const page = await browser.newPage({ viewport: { width: 800, height: 400 }, reducedMotion: "reduce" });
    await page.setContent(SVG("single").replace("::view-transition-group(vt-anchor){animation-duration:1s!important}", ""));
    const t = await page.evaluate(async () => {
      const g = document.getElementById("a1");
      const p = document.startViewTransition(() => g.setAttribute("transform", "translate(400,60)"));
      try { await p.ready; } catch (e) {}
      await new Promise((r) => setTimeout(r, 120));
      const anims = document.getAnimations().map((a) => ({
        name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "",
      }));
      await p.finished.catch(() => {});
      return { anims, mq: matchMedia("(prefers-reduced-motion: reduce)").matches };
    });
    t.vtAnims = t.anims.filter((a) => a.pseudo.includes("view-transition")).length;
    t.platformDisabled = t.vtAnims === 0;
    results.tests.T5a_reduced_motion_platform_default = t;
    await page.close();
  }

  // ---------- T5b: reduced-motion + product-style guard (root old/new only) ----------
  {
    const page = await browser.newPage({ viewport: { width: 800, height: 400 }, reducedMotion: "reduce" });
    await page.setContent(SVG("single"));
    await page.addStyleTag({ content: `
      @media (prefers-reduced-motion:reduce){
        ::view-transition-new(root),::view-transition-old(root){animation:none}
      }` });
    const t = await page.evaluate(async () => {
      const g = document.getElementById("a1");
      const p = document.startViewTransition(() => g.setAttribute("transform", "translate(400,60)"));
      try { await p.ready; } catch (e) {}
      await new Promise((r) => setTimeout(r, 120));
      const anims = document.getAnimations().map((a) => ({
        name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "",
      }));
      await p.finished.catch(() => {});
      return { anims };
    });
    t.rootOldNewAnims = t.anims.filter((a) => /view-transition-(old|new)\(root\)/.test(a.pseudo)).length;
    t.namedGroupAnims = t.anims.filter((a) => a.pseudo.includes("view-transition-group(vt-anchor)")).length;
    t.namedStillAnimatingUnderProductGuard = t.namedGroupAnims > 0;
    results.tests.T5b_reduced_motion_product_guard = t;
    await page.close();
  }

  // ---------- T6: interruption cancels previous transition ----------
  {
    const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
    await page.setContent(SVG("single"));
    const t = await page.evaluate(async () => {
      const g = document.getElementById("a1");
      const t1 = document.startViewTransition(() => g.setAttribute("transform", "translate(200,60)"));
      let t1ready = true;
      try { await t1.ready; } catch (e) { t1ready = false; }
      const t2 = document.startViewTransition(() => g.setAttribute("transform", "translate(450,60)"));
      let t1status = "pending", t1err = null;
      try { await t1.finished; t1status = "finished"; }
      catch (e) { t1status = "rejected"; t1err = e.name + ":" + e.message; }
      let t2status = "pending";
      try { await t2.finished; t2status = "finished"; } catch (e) { t2status = "rejected:" + e.name; }
      return { t1ready, t1status, t1err, t2status };
    });
    t.firstCanceledBySecond = t.t1status === "rejected";
    results.tests.T6_interruption_cancellation = t;
    await page.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
