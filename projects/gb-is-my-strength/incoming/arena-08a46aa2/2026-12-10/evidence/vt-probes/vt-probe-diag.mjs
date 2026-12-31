// Diagnostic v2: distinguish "CSS not applied" vs "engine cannot capture SVG <g>".
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";

const OUT = "/tmp/arena-browser/vt-probe-diag.json";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), diag: {} };

const PAGE = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0}
  #h1{view-transition-name:vt-html;width:90px;height:70px;background:#2a2;display:inline-block}
  #a1{view-transition-name:vt-svg}
  ::view-transition-group(vt-html),::view-transition-group(vt-svg){animation-duration:1s!important}
</style>
<div id="h1">HTML</div>
<svg width="600" height="120" viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg">
  <g id="a1" transform="translate(50,20)"><rect width="90" height="70" fill="#26a"/>
  <text x="45" y="40" fill="#fff" text-anchor="middle">SVG</text></g>
</svg>`;

try {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setContent(PAGE);

  // D1: computed viewTransitionName on both elements
  results.diag.D1_computed = await page.evaluate(() => ({
    svgG: getComputedStyle(document.getElementById("a1")).viewTransitionName,
    htmlDiv: getComputedStyle(document.getElementById("h1")).viewTransitionName,
  }));

  // D3+D4: morph BOTH elements simultaneously; list anims at 300ms
  results.diag.D3_D4_pairs = await page.evaluate(async () => {
    const g = document.getElementById("a1");
    const h = document.getElementById("h1");
    const p = document.startViewTransition(() => {
      g.setAttribute("transform", "translate(400,20)");
      h.style.marginLeft = "300px";
    });
    let ready = true;
    try { await p.ready; } catch (e) { ready = false; }
    await new Promise((r) => setTimeout(r, 300));
    const anims = document.getAnimations().map((a) => ({
      name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "",
    }));
    let svgGroup = null, htmlGroup = null;
    try { svgGroup = getComputedStyle(document.documentElement, "::view-transition-group(vt-svg)").transform; } catch (e) {}
    try { htmlGroup = getComputedStyle(document.documentElement, "::view-transition-group(vt-html)").transform; } catch (e) {}
    await p.finished.catch(() => {});
    return { ready, anims, svgGroup, htmlGroup };
  });

  // D5: interruption detail
  results.diag.D5_interrupt = await page.evaluate(async () => {
    const g = document.getElementById("a1");
    const t1 = document.startViewTransition(() => g.setAttribute("transform", "translate(100,20)"));
    await t1.ready.catch(() => {});
    const t1AnimsAtStart = document.getAnimations().length;
    const t2 = document.startViewTransition(() => g.setAttribute("transform", "translate(450,20)"));
    await new Promise((r) => setTimeout(r, 50));
    const animsAfterT2 = document.getAnimations().map((a) => ({
      name: a.animationName, pseudo: (a.effect && a.effect.pseudoElement) || "", state: a.playState,
    }));
    let t1status = "pending";
    try { await t1.finished; t1status = "finished"; } catch (e) { t1status = "rejected:" + e.name; }
    let t2status = "pending";
    try { await t2.finished; t2status = "finished"; } catch (e) { t2status = "rejected:" + e.name; }
    return { t1AnimsAtStart, animsAfterT2, t1status, t2status };
  });

  results.diag.consoleErrors = errors;
  await page.close();
} finally {
  await browser.close();
}

fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
