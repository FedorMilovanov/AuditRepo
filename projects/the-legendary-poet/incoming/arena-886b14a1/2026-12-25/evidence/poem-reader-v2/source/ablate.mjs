import { createRequire } from "node:module";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const url = "http://127.0.0.1:4173/poets/alexander-pushkin/?poemReader=css";
const variants = {
  as_built: "",
  base_transform_color_only: ".ipt-root .pw{transition:transform .55s var(--poem-ease),color .55s var(--poem-ease)!important}",
  base_transform_only: ".ipt-root .pw{transition:transform .55s var(--poem-ease)!important}",
  base_transform_color_no_shadow_on_return: ".ipt-root .pw{transition:transform .55s var(--poem-ease),color .55s var(--poem-ease)!important} .ipt-root .pw.is-return{transition:transform .7s var(--poem-ease),color .7s var(--poem-ease)!important}",
};
const out = {};
for (const [name, css] of Object.entries(variants)) {
  for (const [pname, vp, cpu] of [["desktop", { width: 1440, height: 900 }, 1], ["mobile_cpu4", { width: 390, height: 844 }, 4]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    if (css) await page.addStyleTag({ content: css });
    const res = await page.evaluate(async () => {
      const words = [...document.querySelectorAll("[data-poem-canonical-word]")].slice(0, 120);
      const times = []; let prev = null;
      const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      for (const next of words) {
        const t0 = performance.now();
        if (prev) prev.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: next }));
        next.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, relatedTarget: prev }));
        void document.body.offsetHeight;
        times.push(performance.now() - t0); prev = next; await frame();
      }
      const s = [...times].sort((a, b) => a - b);
      return { mean: +(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2), median: +s[Math.floor(s.length / 2)].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2) };
    });
    out[`${name}.${pname}`] = res;
    console.log(name, pname, JSON.stringify(res));
    await ctx.close();
  }
}
await browser.close();
