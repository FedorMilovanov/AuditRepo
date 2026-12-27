import { createRequire } from "node:module";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const url = "http://127.0.0.1:4173/poets/alexander-pushkin/?poemReader=css";
const INK = `
.ipt-root .pw{transition:transform .55s var(--poem-ease)!important}
.ipt-root .pw.is-hover,.ipt-root .pw.is-focus,.ipt-root .pw.is-near,.ipt-root .pw.is-return,.ipt-root .pw.is-read{transition:transform .55s var(--poem-ease)!important}
.ipt-root .pw::before,.ipt-root .pw::after{content:attr(data-ink);position:absolute;left:0;top:0;right:0;pointer-events:none;opacity:0;transition:opacity .55s var(--poem-ease)}
.ipt-root .pw::before{color:#d4af37;text-shadow:0 0 8px rgba(212,175,55,.22)}
.ipt-root .pw.is-read::before,.ipt-root .pw.is-return::before,.ipt-root .pw.is-hover::before{opacity:1}
.ipt-root .pw::after{color:#d4af37;text-shadow:0 0 12px rgba(212,175,55,.45),0 0 24px rgba(212,175,55,.12);transition:opacity .3s var(--poem-ease)}
.ipt-root .pw.is-hover::after{opacity:1}
.ipt-root .pw.is-focus::after{opacity:1;color:#f5e6a3;text-shadow:0 0 16px rgba(245,230,163,.62),0 0 42px rgba(212,175,55,.22)}
`;
const out = {};
for (const [pname, vp, cpu] of [["desktop", { width: 1440, height: 900 }, 1], ["mobile_cpu4", { width: 390, height: 844 }, 4]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelectorAll("[data-poem-visual] .pw").forEach((el) => { el.dataset.ink = el.firstChild?.textContent ?? ""; }));
  await page.addStyleTag({ content: INK });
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
  out[pname] = res;
  console.log("ink", pname, JSON.stringify(res));
  await ctx.close();
}
await browser.close();
