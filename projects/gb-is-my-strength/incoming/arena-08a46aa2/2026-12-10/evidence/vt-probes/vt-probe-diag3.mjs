// Diagnostic v3: boundary of named-pair capture (svg root / rect / foreignObject)
// and interruption semantics (skip vs queue).
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";

const OUT = "/tmp/arena-browser/vt-probe-diag3.json";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), diag: {} };

const PAGE = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0}
  svg#s1{view-transition-name:vt-svgroot}
  #r1{view-transition-name:vt-rect}
  #fo1{view-transition-name:vt-fo}
  ::view-transition-group(vt-svgroot),::view-transition-group(vt-rect),
  ::view-transition-group(vt-fo),::view-transition-group(vt-swap){animation-duration:1s!important}
  ::view-transition-group(root){animation-duration:2s!important}
</style>
<svg id="s1" width="600" height="140" viewBox="0 0 600 140" xmlns="http://www.w3.org/2000/svg">
  <rect id="r1" x="20" y="20" width="90" height="70" fill="#26a"/>
  <foreignObject x="150" y="20" width="160" height="80">
    <div xmlns="http://www.w3.org/1999/xhtml" id="fo1" style="background:#a62;height:60px">FO-HTML</div>
  </foreignObject>
</svg>
<div id="swap" style="view-transition-name:vt-swap;width:90px;height:50px;background:#36a">SWAP</div>`;

try {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setContent(PAGE);

  // D6: which elements get named pairs?
  results.diag.D6_capture_boundary = await page.evaluate(async () => {
    const computed = {
      svgRoot: getComputedStyle(document.getElementById("s1")).viewTransitionName,
      rect: getComputedStyle(document.getElementById("r1")).viewTransitionName,
      foDiv: getComputedStyle(document.getElementById("fo1")).viewTransitionName,
    };
    const p = document.startViewTransition(() => {
      document.getElementById("s1").setAttribute("width", "640");
      document.getElementById("r1").setAttribute("x", "420");
      document.getElementById("fo1").style.marginLeft = "200px";
      document.getElementById("swap").textContent = "SWAPPED";
    });
    try { await p.ready; } catch (e) {}
    await new Promise((r) => setTimeout(r, 300));
    const anims = document.getAnimations().map((a) => (a.effect && a.effect.pseudoElement) || "");
    const groups = [...new Set(anims.filter((x) => x.includes("group(")))];
    await p.finished.catch(() => {});
    return { computed, groups };
  });

  // D7: interruption — long root (2s), start t2 after t1 ready:
  // does t2.ready resolve before t1.finished (skip) or after (queue)?
  results.diag.D7_interrupt_semantics = await page.evaluate(async () => {
    const swap = document.getElementById("swap");
    const t1 = document.startViewTransition(() => { swap.textContent = "one"; });
    let t1readyAt = null;
    await t1.ready.then(() => { t1readyAt = performance.now(); }).catch(() => {});
    const t0 = performance.now();
    const t2 = document.startViewTransition(() => { swap.textContent = "two"; });
    const order = [];
    const t1fin = t1.finished.then(() => order.push(["t1finished", performance.now() - t0]))
      .catch((e) => order.push(["t1rejected", e.name, performance.now() - t0]));
    const t2ready = t2.ready.then(() => order.push(["t2ready", performance.now() - t0]))
      .catch((e) => order.push(["t2readyRejected", e.name, performance.now() - t0]));
    const t2fin = t2.finished.then(() => order.push(["t2finished", performance.now() - t0]))
      .catch((e) => order.push(["t2rejected", e.name, performance.now() - t0]));
    await Promise.all([t1fin, t2ready, t2fin]);
    return { order, t1readyAt };
  });

  results.diag.consoleErrors = errors;
  await page.close();
} finally {
  await browser.close();
}

fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
