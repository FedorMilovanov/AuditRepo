// Visual evidence: (1) HTML anchor mid-morph (named pair works),
// (2) SVG-inside anchor mid-morph (no named pair -> root crossfade only).
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 300 } });

  // Case 1: HTML box anchor
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#f4f4f8}
    #h1{position:absolute;left:40px;top:40px;width:120px;height:80px;background:#2a8;
        view-transition-name:vt-html;color:#fff;font:16px sans-serif;text-align:center;line-height:80px}
    ::view-transition-group(vt-html){animation-duration:1.2s!important}
    ::view-transition-group(root){animation-duration:1.2s!important}
  </style><div id="h1">HTML anchor</div>`);
  await page.evaluate(() => {
    const h = document.getElementById("h1");
    window.__t = document.startViewTransition(() => { h.style.left = "480px"; });
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/arena-browser/shot-html-anchor-mid.png" });
  await page.evaluate(() => window.__t.finished.catch(() => {}));

  // Case 2: SVG-inside anchor (named via CSS on <g>) — expect no per-anchor morph
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#f4f4f8}
    svg{position:absolute;left:0;top:0}
    #g1{view-transition-name:vt-svg}
    ::view-transition-group(vt-svg){animation-duration:1.2s!important}
    ::view-transition-group(root){animation-duration:1.2s!important}
  </style>
  <svg width="760" height="260" xmlns="http://www.w3.org/2000/svg">
    <g id="g1"><rect x="40" y="40" width="120" height="80" fill="#a24"/>
    <text x="100" y="85" fill="#fff" font="16px sans-serif" text-anchor="middle">SVG &lt;g&gt; anchor</text></g>
  </svg>`);
  await page.evaluate(() => {
    const g = document.getElementById("g1");
    window.__t = document.startViewTransition(() => { g.setAttribute("transform", "translate(440,0)"); });
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "/tmp/arena-browser/shot-svg-g-mid.png" });
  await page.evaluate(() => window.__t.finished.catch(() => {}));
  console.log("shots done");
} finally { await browser.close(); }
