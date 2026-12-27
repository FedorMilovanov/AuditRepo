import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const variants = { old: base, css: base + "?poemReader=css" };
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, cpu: 1 },
  mobile_cpu4: { viewport: { width: 390, height: 844 }, cpu: 4 },
};
const out = {};
for (const [pname, prof] of Object.entries(profiles)) {
  for (const [vname, url] of Object.entries(variants)) {
    const ctx = await browser.newContext({ viewport: prof.viewport, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: prof.cpu });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    // Pick the first poem's visual block and sweep the pointer across its words.
    const box = await page.locator("[data-poem-canonical]").first().boundingBox();
    await page.evaluate(() => {
      window.__jank = []; window.__longtasks = [];
      let last = performance.now();
      const tick = (t) => { const d = t - last; if (d > 50) window.__jank.push(Math.round(d)); last = t; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__longtasks.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: false });
    });
    const m0 = await cdp.send("Performance.getMetrics");
    const get = (m, n) => m.metrics.find((x) => x.name === n)?.value ?? 0;
    const x0 = box.x + 6, x1 = box.x + Math.min(box.width - 6, 320);
    const rowsY = [box.y + 30, box.y + 80, box.y + 130, box.y + 180, box.y + 230];
    const t0 = Date.now();
    let moves = 0;
    for (const y of rowsY) {
      for (let x = x0; x <= x1; x += 9) { await page.mouse.move(x, y); moves++; await page.waitForTimeout(16); }
    }
    await page.waitForTimeout(900);
    const m1 = await cdp.send("Performance.getMetrics");
    const jank = await page.evaluate(() => window.__jank);
    const longtasks = await page.evaluate(() => window.__longtasks);
    out[`${pname}.${vname}`] = {
      moves,
      sweepMs: Date.now() - t0,
      scriptingMs: Math.round((get(m1, "ScriptDuration") - get(m0, "ScriptDuration")) * 1000),
      layoutMs: Math.round((get(m1, "LayoutDuration") - get(m0, "LayoutDuration")) * 1000),
      recalcStyleMs: Math.round((get(m1, "RecalcStyleDuration") - get(m0, "RecalcStyleDuration")) * 1000),
      taskMs: Math.round((get(m1, "TaskDuration") - get(m0, "TaskDuration")) * 1000),
      longTasks: longtasks.length, longTaskMsSum: longtasks.reduce((a, b) => a + b, 0), longTaskMax: Math.max(0, ...longtasks),
      frameGaps: jank.length, frameGapMax: Math.max(0, ...jank),
      domNodes: await page.evaluate(() => document.getElementsByTagName("*").length),
    };
    console.log(pname, vname, JSON.stringify(out[`${pname}.${vname}`]));
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/sweep.json", JSON.stringify(out, null, 1));
console.log("done");
