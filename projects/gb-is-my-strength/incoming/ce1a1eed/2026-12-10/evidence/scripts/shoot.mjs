import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4321';
const OUT = '/tmp/shots';
const pages = [
  { path: '/rodosloviye/', file: 'b-rodosloviye-1440x1000.png', waitSel: '.react-flow__node', map: false },
  { path: '/karty/avraam/', file: 'b-map-avraam-1440x1000.png', waitSel: '.me-map', map: true },
  { path: '/karty/yeshua/', file: 'b-map-yeshua-1440x1000.png', waitSel: '.me-map', map: true },
  { path: '/map/', file: 'b-map-atlas-1440x1000.png', waitSel: null, map: false },
];

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell',
  defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});

const results = [];
for (const p of pages) {
  const page = await browser.newPage();
  const entry = { path: p.path, ok: false };
  try {
    const resp = await page.goto(BASE + p.path, { waitUntil: 'networkidle2', timeout: 120000 });
    entry.status = resp?.status();
    if (p.waitSel) {
      try { await page.waitForSelector(p.waitSel, { timeout: 60000 }); entry.selector = p.waitSel; }
      catch { entry.selector = 'TIMEOUT:' + p.waitSel; }
    }
    // let fonts settle + label-declutter rAF pass run (document.fonts.ready hook)
    await new Promise(r => setTimeout(r, 4000));
    if (p.map) {
      entry.probe = await page.evaluate(() => {
        const holder = document.querySelector('[data-label-declutter-count]');
        return {
          declutterCount: holder?.getAttribute('data-label-declutter-count') ?? null,
          declutterTotal: holder?.getAttribute('data-label-declutter-total') ?? null,
          hiddenAttr: document.querySelectorAll('[data-label-declutter="hidden"]').length,
          mirrored: document.querySelectorAll('[data-label-mirrored]').length,
          placeGroups: document.querySelectorAll('g[data-place-id]').length,
          placeLabels: document.querySelectorAll('.me-place-label').length,
          annotations: document.querySelectorAll('[data-label-annotation="1"]').length,
          theme: document.querySelector('.me-map')?.getAttribute('data-map-theme') ?? null,
          zoomBucket: document.querySelector('svg[data-zoom-bucket]')?.getAttribute('data-zoom-bucket') ?? null,
        };
      });
    }
    await page.screenshot({ path: `${OUT}/${p.file}` });
    entry.ok = true;
    entry.file = p.file;
  } catch (e) {
    entry.error = String(e).slice(0, 300);
    try { await page.screenshot({ path: `${OUT}/FAIL-${p.file}` }); } catch {}
  }
  results.push(entry);
  await page.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/runtime-probe.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
