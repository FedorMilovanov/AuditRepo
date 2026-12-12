// D8: duplicate view-transition-name on HTML elements (skip rule + console error)
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), diag: {} };
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    .dup{view-transition-name:vt-dup;width:80px;height:60px;background:#36a;display:inline-block}
  </style>
  <div class="dup" id="x1">X1</div><div class="dup" id="x2">X2</div>`);
  results.diag.D8 = await page.evaluate(async () => {
    const p = document.startViewTransition(() => {
      document.getElementById("x1").textContent = "X1b";
      document.getElementById("x2").textContent = "X2b";
    });
    let ready = true;
    try { await p.ready; } catch (e) { ready = false; }
    await new Promise((r) => setTimeout(r, 200));
    const anims = document.getAnimations().map((a) => (a.effect && a.effect.pseudoElement) || "");
    const dupGroups = anims.filter((x) => x.includes("vt-dup")).length;
    const rootGroups = anims.filter((x) => x.includes("group(root)")).length;
    await p.finished.catch(() => {});
    return { ready, dupGroups, rootGroups, allGroups: [...new Set(anims.filter(x=>x.includes("group(")))] };
  });
  results.diag.consoleErrors = errors;
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync("/tmp/arena-browser/vt-probe-diag4.json", JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
