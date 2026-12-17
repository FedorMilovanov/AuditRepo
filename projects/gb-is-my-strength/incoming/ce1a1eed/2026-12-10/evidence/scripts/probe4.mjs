import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4321';
const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell',
  defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});

const out = {};

// 1) runtime genealogy geometry (cross-check vs bench F1)
{
  const page = await browser.newPage();
  await page.goto(BASE + '/rodosloviye/', { waitUntil: 'networkidle2', timeout: 120000 });
  await page.waitForSelector('.react-flow__node', { timeout: 60000 });
  await new Promise(r => setTimeout(r, 5000));
  out.genealogy = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('.react-flow__node')].map(n => {
      const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(n.style.transform || '');
      return {
        id: n.getAttribute('data-id') || '',
        x: m ? parseFloat(m[1]) : null,
        y: m ? parseFloat(m[2]) : null,
        w: n.offsetWidth,
        h: n.offsetHeight,
      };
    }).filter(n => n.x !== null);
    let overlaps = 0;
    const pairs = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 0 && oy > 0) { overlaps++; if (pairs.length < 10) pairs.push([a.id, b.id, Math.round(ox), Math.round(oy)]); }
      }
    }
    const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y);
    return {
      nodeCount: nodes.length,
      edgeCount: document.querySelectorAll('.react-flow__edge').length,
      uniqueSizes: [...new Set(nodes.map(n => n.w + 'x' + n.h))],
      overlaps,
      overlapPairs: pairs,
      bbox: {
        x0: Math.min(...xs), y0: Math.min(...ys),
        x1: Math.max(...nodes.map(n => n.x + n.w)), y1: Math.max(...nodes.map(n => n.y + n.h)),
      },
      sampleIds: nodes.slice(0, 5).map(n => n.id),
    };
  });
  await page.close();
}

// 2) avraam declutter under zoom-in
{
  const page = await browser.newPage();
  await page.goto(BASE + '/karty/avraam/', { waitUntil: 'networkidle2', timeout: 120000 });
  await page.waitForSelector('.me-map', { timeout: 60000 });
  await new Promise(r => setTimeout(r, 3000));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('button,a,div,span')].find(e => e.textContent?.trim() === 'Начать изучение');
    if (el) el.click();
  });
  await new Promise(r => setTimeout(r, 3000));
  const probe = () => page.evaluate(() => ({
    declutterCount: document.querySelector('[data-label-declutter-count]')?.getAttribute('data-label-declutter-count'),
    declutterTotal: document.querySelector('[data-label-declutter-count]')?.getAttribute('data-label-declutter-total'),
    hidden: document.querySelectorAll('[data-label-declutter="hidden"]').length,
    hiddenPlaces: document.querySelectorAll('g[data-place-id][data-label-declutter="hidden"]').length,
    mirrored: document.querySelectorAll('[data-label-mirrored]').length,
    zoomBucket: document.querySelector('svg[data-zoom-bucket]')?.getAttribute('data-zoom-bucket'),
  }));
  out.avraamZoom = [{ step: 'after-dismiss', ...(await probe()) }];
  for (let i = 1; i <= 4; i++) {
    await page.evaluate(() => {
      const btn = document.querySelector('.me-zoom-btn');
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 2500));
    out.avraamZoom.push({ step: 'zoom-in-' + i, ...(await probe()) });
  }
  await page.screenshot({ path: '/tmp/shots/map-avraam-zoomed.jpg', type: 'jpeg', quality: 85 });
  await page.close();
}

await browser.close();
fs.writeFileSync('/tmp/shots/runtime-probe4.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
