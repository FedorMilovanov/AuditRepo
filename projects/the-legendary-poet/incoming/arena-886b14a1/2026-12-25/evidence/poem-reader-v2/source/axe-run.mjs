import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const axeSrc = fs.readFileSync("/home/user/tlp-work/lh/node_modules/axe-core/axe.min.js", "utf8");
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const out = {};
for (const [name, url] of [["old", base], ["css", base + "?poemReader=css"]]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.addScriptTag({ content: axeSrc });
  const res = await page.evaluate(async () => {
    const r = await window.axe.run(document.querySelector("[data-poem-text]"), { runOnly: ["wcag2a", "wcag2aa", "best-practice"] });
    return { violations: r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), passes: r.passes.length, incomplete: r.incomplete.length };
  });
  // Keyboard/selection: canonical text must stay selectable and visual layer hidden from AT.
  res.visualAriaHidden = await page.evaluate(() => document.querySelector("[data-poem-visual]").getAttribute("aria-hidden"));
  res.selectable = await page.evaluate(() => getComputedStyle(document.querySelector("[data-poem-canonical]")).userSelect);
  out[name] = res;
  await page.close();
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/axe-final.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
