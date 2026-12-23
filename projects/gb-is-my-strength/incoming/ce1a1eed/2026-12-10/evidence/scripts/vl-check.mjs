// vl-check.mjs — independent Visual Loop probe (ce1a1eed / ШТУРМАН)
// Measures, without using the lab's own verifier:
//   1) console errors / uncaught page errors / failed requests
//   2) horizontal overflow (scrollWidth vs innerWidth)
//   3) leaf text-element overlap (DOM + SVG <text>), visibility-filtered,
//      containment pairs excluded
//   4) viewport screenshots (desktop 1440x1000, mobile 390x844)
// Usage: node vl-check.mjs <outDir> <file://url> <label> [--theme] [--view=tab]
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const [outDir, url, label, ...flags] = process.argv.slice(2);
const wantTheme = flags.includes('--theme');
const viewFlag = flags.find(f => f.startsWith('--view='));
const view = viewFlag ? viewFlag.split('=')[1] : null;
fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell',
  defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});

const result = { label, url, runs: [] };
const viewports = label.includes('mobile') ? [{ width: 390, height: 844 }] : [{ width: 1440, height: 1000 }];

for (const vp of viewports) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  const errors = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + String(e).slice(0, 200)));
  page.on('requestfailed', r => failed.push(r.url().slice(-80) + ' :: ' + (r.failure()?.errorText || '')));
  const run = { viewport: vp, errors, failed };
  try {
    const resp = await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    run.status = resp?.status?.() ?? null;
    if (view) {
      await page.evaluate(v => {
        const b = document.querySelector(`.tab[data-view="${v}"]`);
        if (b) b.click();
      }, view);
      await new Promise(r => setTimeout(r, 1200));
    }
    if (wantTheme) {
      await page.click('#theme-btn');
      await new Promise(r => setTimeout(r, 600));
    }
    await new Promise(r => setTimeout(r, 2500)); // fonts + view transition settle

    run.metrics = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      // leaf text elements: own direct text, visible, not aria-hidden
      const leaves = [];
      const all = document.querySelectorAll('body *');
      const ownText = el => [...el.childNodes]
        .filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
      for (const el of all) {
        const t = ownText(el);
        if (t.length < 2) continue;
        if (typeof el.checkVisibility === 'function' &&
            !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (r.bottom < -50 || r.top > window.innerHeight + 50) continue; // offscreen
        leaves.push({ el, t: t.slice(0, 40), r });
      }
      const overlaps = [];
      for (let i = 0; i < leaves.length; i++) {
        for (let j = i + 1; j < leaves.length; j++) {
          const a = leaves[i], b = leaves[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue; // containment = layout, not collision
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 1 && h > 1) {
            overlaps.push({ a: a.t, b: b.t, area: Math.round(w * h) });
          }
        }
      }
      overlaps.sort((x, y) => y.area - x.area);
      return {
        overflowPx: overflow,
        leafCount: leaves.length,
        overlapCount: overlaps.length,
        topOverlaps: overlaps.slice(0, 6),
      };
    });
    const shot = path.join(outDir, `${label}-${vp.width}x${vp.height}${wantTheme ? '-dark' : ''}.jpg`);
    await page.screenshot({ path: shot, type: 'jpeg', quality: 80 });
    run.shot = path.basename(shot);
  } catch (e) {
    run.fatal = String(e).slice(0, 300);
  }
  result.runs.push(run);
  await page.close();
}
await browser.close();
console.log(JSON.stringify(result, null, 2));
