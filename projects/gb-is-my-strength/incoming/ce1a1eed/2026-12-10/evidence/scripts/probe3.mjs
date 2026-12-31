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

const breakdown = () => {
  const all = [...document.querySelectorAll('[data-label-declutter="hidden"]')];
  const bucket = (sel) => all.filter(el => el.matches(sel) || el.closest(sel)).length;
  return {
    totalHidden: all.length,
    inBaseGeo: bucket('#me-base-geo'),
    inPlaces: bucket('g[data-place-id]'),
    inWaypoints: bucket('[data-screen-anchor="waypoint"]'),
    isAnnotationEl: all.filter(el => el.getAttribute('data-label-annotation') === '1').length,
    hiddenPlaceNames: all.filter(el => el.closest('g[data-place-id]')).map(el => (el.closest('g[data-place-id]').querySelector('.me-place-label')?.textContent || '').trim()).slice(0, 40),
    mirrored: document.querySelectorAll('[data-label-mirrored]').length,
    declutterCount: document.querySelector('[data-label-declutter-count]')?.getAttribute('data-label-declutter-count'),
    declutterTotal: document.querySelector('[data-label-declutter-count]')?.getAttribute('data-label-declutter-total'),
    zoomBucket: document.querySelector('svg[data-zoom-bucket]')?.getAttribute('data-zoom-bucket'),
  };
};

const out = {};
for (const slug of ['ishod', 'avraam']) {
  const page = await browser.newPage();
  await page.goto(`${BASE}/karty/${slug}/`, { waitUntil: 'networkidle2', timeout: 120000 });
  await page.waitForSelector('.me-map', { timeout: 60000 });
  await new Promise(r => setTimeout(r, 3000));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('button,a,div,span')].find(e => e.textContent?.trim() === 'Начать изучение');
    if (el) el.click();
  });
  await new Promise(r => setTimeout(r, 4000));
  out[slug] = await page.evaluate(breakdown);
  await page.close();
}
await browser.close();
fs.writeFileSync('/tmp/shots/runtime-probe3.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
