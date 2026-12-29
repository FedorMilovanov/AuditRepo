// UI-witness harness: /rodosloviye/ chronology at Product main 850a1ca48 (local production-like dist).
const { chromium } = require('playwright-core');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8899';
const OUT = '/home/user/AuditRepo/projects/gb-is-my-strength/incoming/arena-8533aa13/2026-12-10-r2/evidence';

const TARGETS = [
  { id: 'terah--gen-11-24',  nodeId: 'terah',  search: 'Фарра',   expect: { birth: 1878, death: 2083, life: 205 } },
  { id: 'abraham--gen-11-26', nodeId: 'abram',  search: 'Авраам', expect: { birth: 2008, death: 2183, life: 175 } },
  { id: 'sarah--gen-11-29',  nodeId: 'sarah',  search: 'Сарра',   expect: { birth: 2018, death: 2145, life: 127 } },
  { id: 'isaac--gen-17-19',  nodeId: 'isaac',  search: 'Исаак',   expect: { birth: 2108, death: 2288, life: 180 } },
  { id: 'israel--gen-25-26', nodeId: 'jacob',  search: 'Иаков',   expect: { birth: 2168, death: 2315, life: 147 } },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/tmp/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--force-color-profile=srgb']
  });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });

  const receipt = { witness: 'rodosloviye-chronology-ui/1', anchor: '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5',
    tier: 'local production-like dist at exact SHA, headless Chromium — NOT a live-site witness', persons: {} };

  await page.goto(BASE + '/rodosloviye/', { waitUntil: 'networkidle' });
  await page.waitForSelector('input[role="combobox"]', { timeout: 20000 });
  await page.waitForTimeout(1200);

  // initial view card
  receipt.initialViewText = (await page.evaluate(() => document.body.innerText)).slice(0, 600);
  await page.screenshot({ path: OUT + '/01-rodosloviye-initial-1440x1000.png' });

  for (const t of TARGETS) {
    const input = page.locator('input[role="combobox"]');
    await input.scrollIntoViewIfNeeded();
    await input.fill(t.search);
    await page.waitForTimeout(600);
    // unique names auto-select (no dropdown); ambiguous ones show [role=option]
    const optCount = await page.locator('[role="option"]').count();
    if (optCount > 0) await page.locator('[role="option"]').first().click();
    // search focuses the node in the graph; the detail panel opens on node click
    const nodeEl = page.locator(`.react-flow__node[data-id="${t.nodeId}"]`);
    await nodeEl.waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(300);
    const nodeText = (await nodeEl.innerText()).replace(/\n/g, ' | ');
    await nodeEl.click();
    await page.waitForSelector('[aria-label^="Детали:"]', { timeout: 8000 });
    await page.waitForTimeout(350);
    const detail = await page.locator('[aria-label^="Детали:"]').innerText();
    const panelLabel = await page.locator('[aria-label^="Детали:"]').getAttribute('aria-label');
    // node card text (person node in the graph)
    const nodeTexts = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.react-flow__node')).map(n => n.innerText.replace(/\n/g, ' | ')));
    const birth = Number((detail.match(/Рождение:\s*AM\s*(\d+)/) || [])[1]);
    const death = Number((detail.match(/Смерть:\s*AM\s*(\d+)/) || [])[1]);
    const life  = Number((detail.match(/Прожил\s*(\d+)/) || [])[1]);
    receipt.persons[t.id] = { panelLabel, birth, death, life,
      expect: t.expect,
      nodeCard: nodeText,
      match: birth === t.expect.birth && death === t.expect.death && life === t.expect.life };
    if (t.id === 'abraham--gen-11-26') await page.screenshot({ path: OUT + '/02-detail-panel-abraham-AM2008.png' });
    if (t.id === 'israel--gen-25-26') await page.screenshot({ path: OUT + '/03-detail-panel-jacob-AM2168.png' });
    receipt.persons[t.id].nodeTextSample = nodeTexts.slice(0, 6);
  }

  // negative / absence control: jacob-egypt anchor (AM 2298) — data-only today?
  receipt.absence = await page.evaluate(() => {
    const t = document.body.innerText;
    return { has2298: t.includes('2298'), hasEgipet: t.includes('Египет'), hasPereselenie: t.includes('Переселение') };
  });

  // mobile 390x844 initial + one detail
  const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pageM = await ctxM.newPage();
  await pageM.goto(BASE + '/rodosloviye/', { waitUntil: 'networkidle' });
  await pageM.waitForTimeout(1500);
  await pageM.screenshot({ path: OUT + '/04-rodosloviye-mobile-390x844.png' });

  receipt.errors = errors;
  receipt.allMatch = Object.values(receipt.persons).every(p => p.match);
  fs.writeFileSync(OUT + '/ui-witness-receipt.json', JSON.stringify(receipt, null, 2));
  console.log('allMatch:', receipt.allMatch);
  for (const [k, v] of Object.entries(receipt.persons)) console.log(k, v.birth, v.death, v.life, v.match ? 'MATCH' : 'MISMATCH');
  console.log('absence:', JSON.stringify(receipt.absence), 'errors:', errors.length);
  await browser.close();
})().catch(e => { console.error('RUNNER-ERR', e); process.exit(1); });
