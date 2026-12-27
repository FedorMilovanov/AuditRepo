import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const variants = { old: base, css: base + "?poemReader=css" };
const profiles = { desktop: { viewport: { width: 1440, height: 900 }, cpu: 1 }, mobile_cpu4: { viewport: { width: 390, height: 844 }, cpu: 4 } };
const out = {};
for (const [pname, prof] of Object.entries(profiles)) {
  for (const [vname, url] of Object.entries(variants)) {
    const ctx = await browser.newContext({ viewport: prof.viewport, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Performance.enable");
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: prof.cpu });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const res = await page.evaluate(async () => {
      const words = [...document.querySelectorAll("[data-poem-canonical-word]")].slice(0, 120);
      const vis = document.querySelector("[data-poem-visual]");
      const visWords = [...vis.querySelectorAll(":scope > div > span")];
      const times = [];
      let prev = null;
      const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      for (let i = 0; i < words.length; i++) {
        const next = words[i];
        const t0 = performance.now();
        if (prev) prev.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: next }));
        next.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, relatedTarget: prev }));
        // force style + layout of the visual layer, as a real frame would
        void document.body.offsetHeight;
        times.push(performance.now() - t0);
        prev = next;
        await frame();
      }
      const s = [...times].sort((a, b) => a - b);
      const mean = times.reduce((a, b) => a + b, 0) / times.length;
      return { n: times.length, mean: +mean.toFixed(2), median: +s[Math.floor(s.length / 2)].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), max: +s[s.length - 1].toFixed(2), visualWords: visWords.length };
    });
    const m = await cdp.send("Performance.getMetrics");
    const g = (n) => +(m.metrics.find((x) => x.name === n)?.value ?? 0).toFixed(3);
    res.scriptS = g("ScriptDuration"); res.styleS = g("RecalcStyleDuration"); res.layoutS = g("LayoutDuration"); res.taskS = g("TaskDuration");
    out[`${pname}.${vname}`] = res;
    console.log(pname, vname, JSON.stringify(res));
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/hovercost.json", JSON.stringify(out, null, 1));
console.log("done");
