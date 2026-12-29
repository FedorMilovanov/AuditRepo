import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4321';
const OUT = '/tmp/shots';
const routes = ['avraam', 'ishod', 'melachim', 'shoftim', 'early-church', 'maccabim', 'shvatim'];

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell',
  defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});

const probeMap = async (page) => page.evaluate(() => {
  const holder = document.querySelector('[data-label-declutter-count]');
  return {
    declutterCount: holder?.getAttribute('data-label-declutter-count') ?? null,
    declutterTotal: holder?.getAttribute('data-label-declutter-total') ?? null,
    hiddenAttr: document.querySelectorAll('[data-label-declutter="hidden"]').length,
    mirrored: document.querySelectorAll('[data-label-mirrored]').length,
    placeGroups: document.querySelectorAll('g[data-place-id]').length,
    placeLabels: document.querySelectorAll('.me-place-label').length,
    theme: document.querySelector('.me-map')?.getAttribute('data-map-theme') ?? null,
    zoomBucket: document.querySelector('svg[data-zoom-bucket]')?.getAttribute('data-zoom-bucket') ?? null,
    introVisible: !![...document.querySelectorAll('button,a,div')].find(el => el.textContent?.trim() === 'Начать изучение' && el.offsetParent),
  };
});

const results = { maps: [], pages: [] };

for (const slug of routes) {
  const page = await browser.newPage();
  const entry = { route: slug };
  try {
    await page.goto(`${BASE}/karty/${slug}/`, { waitUntil: 'networkidle2', timeout: 120000 });
    await page.waitForSelector('.me-map', { timeout: 60000 });
    await new Promise(r => setTimeout(r, 3000));
    entry.beforeDismiss = await probeMap(page);
    // dismiss intro card if present
    const clicked = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button,a,div,span')].find(e => e.textContent?.trim() === 'Начать изучение');
      if (el) { el.click(); return true; }
      return false;
    });
    entry.dismissed = clicked;
    await new Promise(r => setTimeout(r, 4000));
    entry.afterDismiss = await probeMap(page);
    await page.screenshot({ path: `${OUT}/map-${slug}-live.jpg`, type: 'jpeg', quality: 85 });
    entry.shot = `map-${slug}-live.jpg`;
  } catch (e) {
    entry.error = String(e).slice(0, 300);
  }
  results.maps.push(entry);
  await page.close();
}

// textual probes for non-map pages
for (const p of ['/rodosloviye/', '/karty/yeshua/', '/map/']) {
  const page = await browser.newPage();
  const entry = { path: p };
  try {
    await page.goto(BASE + p, { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise(r => setTimeout(r, 5000));
    entry.info = await page.evaluate(() => ({
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()).slice(0, 3),
      reactFlowNodes: document.querySelectorAll('.react-flow__node').length,
      reactFlowNodeTexts: [...document.querySelectorAll('.react-flow__node')].slice(0, 6).map(n => n.textContent.trim().slice(0, 60)),
      meMap: !!document.querySelector('.me-map'),
      bodyHead: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400),
    }));
    await page.screenshot({ path: `${OUT}/probe-${p.replace(/\W+/g, '_')}.jpg`, type: 'jpeg', quality: 85 });
  } catch (e) {
    entry.error = String(e).slice(0, 300);
  }
  results.pages.push(entry);
  await page.close();
}

await browser.close();
fs.writeFileSync(`${OUT}/runtime-probe2.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
