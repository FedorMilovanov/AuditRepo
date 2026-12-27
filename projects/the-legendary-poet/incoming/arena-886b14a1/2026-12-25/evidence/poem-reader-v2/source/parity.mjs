import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const variants = { old: base, css: base + "?poemReader=css" };
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const out = {};
const pick = (page, sel) => page.evaluate(([s]) => {
  const el = document.querySelector(s); if (!el) return null;
  const cs = getComputedStyle(el);
  const tr = cs.transform === "none" ? "matrix(1,0,0,1,0,0)" : cs.transform;
  const m = new DOMMatrix(tr);
  const b = getComputedStyle(el, "::before"), a = getComputedStyle(el, "::after");
  // Effective ink: old variant paints colour on the element; css variant paints it on ::before/::after.
  const isCss = el.closest("[data-reader='css']") !== null;
  let colour, shadow, glow;
  if (isCss) {
    const afterOn = +a.opacity > 0.5, beforeOn = +b.opacity > 0.5;
    const top = afterOn ? a : beforeOn ? b : null;
    colour = top ? top.color : cs.color;
    shadow = top ? top.textShadow : cs.textShadow;
  } else { colour = cs.color; shadow = cs.textShadow; }
  return { scale: +m.a.toFixed(3), ty: +m.f.toFixed(1), colour, glow: shadow !== "none", filter: cs.filter === "none" ? "none" : "blur", opacity: +(+cs.opacity).toFixed(2) };
}, [sel]);
for (const [vp, size] of Object.entries(viewports)) {
  for (const [name, url] of Object.entries(variants)) {
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    // Tag words identically in both variants (test-only DOM marks, not product code).
    await page.evaluate(() => {
      const canon = [...document.querySelectorAll("[data-poem-canonical]")][0];
      const lines = [...canon.children];
      lines.forEach((line, li) => {
        [...line.querySelectorAll("[data-poem-canonical-word]")].forEach((w, wi) => { w.dataset.t = `${li}-${wi}`; });
      });
      const vis = document.querySelector("[data-poem-visual]");
      [...vis.children].forEach((line, li) => {
        [...line.children].forEach((w, wi) => { if (w.tagName === "SPAN") w.dataset.t = `${li}-${wi}`; });
      });
    });
    const visualWord = (k) => `[data-poem-visual] [data-t="${k}"]`;
    // find a word in the first poem with a right neighbour on the same line
    const key = "1-2";
    const canonical = page.locator(`[data-poem-canonical-word][data-t="${key}"]`).first();
    await canonical.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const res = {};
    res.keyWord = await page.evaluate((k) => document.querySelector(`[data-poem-canonical-word][data-t="${k}"]`)?.innerText, key);
    res.rest = await pick(page, visualWord(key));
    res.restNeighbor = await pick(page, visualWord("1-3"));
    const bb = await canonical.boundingBox();
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.waitForTimeout(400); // sample hover before the 650 ms dwell turns it into focus
    res.hover = await pick(page, visualWord(key));
    res.focusedAtHover = await page.evaluate(() => !!document.querySelector(".is-focus"));
    res.hoverNeighbor = await pick(page, visualWord("1-3"));
    res.hoverFarWord = await pick(page, visualWord("2-1"));
    await page.waitForTimeout(1100);
    res.focus = await pick(page, visualWord(key));
    res.focusSibling = await pick(page, visualWord("1-3"));
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1200);
    res.afterLeave = await pick(page, visualWord(key));
    res.afterLeaveSibling = await pick(page, visualWord("1-3"));
    // canonical text and accessibility of the visual layer
    res.canonicalText = await page.evaluate(() => document.querySelector("[data-poem-canonical]").innerText.slice(0, 200));
    res.visualAriaHidden = await page.evaluate(() => document.querySelector("[data-poem-visual]").getAttribute("aria-hidden"));
    res.wordCount = await page.evaluate(() => document.querySelectorAll("[data-poem-visual] span[data-pw-visual], [data-poem-visual] .pw").length);
    out[`${vp}.${name}`] = res;
    if (vp === "desktop") await page.screenshot({ path: `shots/parity-${name}-${vp}.png`, fullPage: false });
    await page.close();
  }
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/parity.json", JSON.stringify(out, null, 1));
console.log("done");
