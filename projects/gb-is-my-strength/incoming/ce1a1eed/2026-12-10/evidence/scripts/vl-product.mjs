// vl-product.mjs — Visual Loop probe for a running Product/preview server.
// Metric contract matches vl-check.mjs: console/page/request errors, horizontal
// overflow, leaf-text overlaps (visibility-filtered, containment excluded),
// plus atlas mode, scene navigation and screenshots.
// Usage:
//   node vl-product.mjs <base> <path> <label> <desktop|mobile> [dark] [click:<text>]
//   node vl-product.mjs <base> <path> <label> <desktop|mobile> expect:<classic|spatial> [dark] [click:<text>]
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const [base, p, label, vpArg, ...flags] = process.argv.slice(2);
const dark = flags.includes('dark');
const clickFlag = flags.find(f => f.startsWith('click:'));
const clickText = clickFlag ? clickFlag.slice(6) : null;
const expectFlag = flags.find(f => f.startsWith('expect:'));
const expect = expectFlag ? expectFlag.slice(7) : (p.includes('atlas=svg') ? 'spatial' : 'classic');
const outDir = '/tmp/vl/product-shots';
fs.mkdirSync(outDir, { recursive: true });
const vp = vpArg === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 1000 };

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell',
  defaultViewport: vp,
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});
const page = await browser.newPage();
const errors = [], failed = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 220)); });
page.on('pageerror', e => errors.push('PAGEERROR: ' + String(e).slice(0, 220)));
page.on('requestfailed', r => failed.push(r.url().slice(-90) + ' :: ' + (r.failure()?.errorText || '')));

const out = { label, url: base + p, viewport: vp, expect, errors, failed };
try {
  const resp = await page.goto(base + p, { waitUntil: 'networkidle2', timeout: 120000 });
  out.status = resp?.status?.() ?? null;
  // Wait for the mode-specific signal so hydration cannot race the capture.
  const sel = expect === 'spatial' ? '[data-g09-exit-spatial]' : '.react-flow__node';
  try {
    await page.waitForSelector(sel, { timeout: 45000 });
    out.ready = sel;
  } catch { out.ready = 'TIMEOUT:' + sel; }
  await new Promise(r => setTimeout(r, 3500)); // fonts + declutter rAF + settle
  // The atlas section sits below the page hero: scroll it into view or every
  // viewport-bounded metric/screenshot only sees the hero.
  out.scrolled = await page.evaluate(() => {
    const target = document.querySelector('[data-genealogy-atlas-mode]') ||
      document.querySelector('.react-flow__node')?.closest('section,div');
    if (!target) return null;
    const y = target.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo(0, Math.max(0, y));
    return Math.round(window.scrollY);
  });
  await new Promise(r => setTimeout(r, 2500));

  if (dark) {
    for (let i = 0; i < 4; i++) {
      const done = await page.evaluate(() => {
        if (document.documentElement.classList.contains('dark')) return true;
        const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '').includes('Переключить тему') || (x.textContent || '').includes('Ночь'));
        if (b) { b.click(); return false; }
        return false;
      });
      await new Promise(r => setTimeout(r, 900));
      if (done) break;
      const ok = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      if (ok) break;
    }
  }
  if (clickText) {
    out.clicked = await page.evaluate((txt) => {
      const isSkippable = n => ['STYLE', 'SCRIPT', 'NOSCRIPT', 'TEMPLATE'].includes(n.tagName);
      const norm = s => (s || '').replace(/\s+/g, ' ');
      const candidates = [...document.querySelectorAll('g[data-g09-cluster-node], [data-spatial-hit], button, [role="button"], a')]
        .filter(n => !isSkippable(n) && n.getBoundingClientRect().width > 4);
      const el = candidates.find(n => norm(n.getAttribute('aria-label') || '').includes(txt) ||
                                     norm(n.textContent || '').includes(txt));
      if (!el) return null;
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      return norm(el.getAttribute('aria-label') || el.textContent || '').slice(0, 80);
    }, clickText);
    await new Promise(r => setTimeout(r, 4000));
    if (dark) {
    for (let i = 0; i < 4; i++) {
      const done = await page.evaluate(() => {
        if (document.documentElement.classList.contains('dark')) return true;
        const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '').includes('Переключить тему') || (x.textContent || '').includes('Ночь'));
        if (b) { b.click(); return false; }
        return false;
      });
      await new Promise(r => setTimeout(r, 900));
      if (done) break;
      const ok = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      if (ok) break;
    }
  }
  }

  // Screenshot BEFORE metrics (metrics are cheap and re-runnable).
  const shot = path.join(outDir, `${label}.jpg`);
  await page.screenshot({ path: shot, type: 'jpeg', quality: 82 });
  out.shot = shot;

  out.metrics = await page.evaluate(() => {
    const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
    const leaves = [];
    for (const el of document.querySelectorAll('body *')) {
      const t = ownText(el);
      if (t.length < 2) continue;
      if (typeof el.checkVisibility === 'function' &&
          !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      leaves.push({ el, t: t.slice(0, 40), r });
    }
    const overlaps = [];
    for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
      const a = leaves[i], b = leaves[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 1 && h > 1) overlaps.push({ a: a.t, b: b.t, area: Math.round(w * h) });
    }
    overlaps.sort((x, y) => y.area - x.area);
    return {
      overflowPx: document.documentElement.scrollWidth - innerWidth,
      leafCount: leaves.length,
      overlapCount: overlaps.length,
      topOverlaps: overlaps.slice(0, 8),
      atlasMode: document.querySelector('[data-genealogy-atlas-mode]')?.getAttribute('data-genealogy-atlas-mode') ?? null,
      reactFlowNodes: document.querySelectorAll('.react-flow__node').length,
      spatialHits: document.querySelectorAll('[data-spatial-hit]').length,
      g09Exit: !!document.querySelector('[data-g09-exit-spatial]'),
      theme: document.documentElement.getAttribute('data-theme'),
      htmlDark: document.documentElement.classList.contains('dark'),
      h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()).slice(0, 2),
    };
  });
} catch (e) {
  out.fatal = String(e).slice(0, 400);
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
