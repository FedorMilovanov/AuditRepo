#!/usr/bin/env node
/**
 * verify_lab.mjs — Headless Chromium 153 verification + visual evidence capture
 * for AuditRepo Spatial Atlas Prototype Lab.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = path.join(HERE, 'evidence');
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

const pwPath = require.resolve('playwright', { paths: ['/tmp/arena-browser'] });
const chrPath = require.resolve('@sparticuz/chromium', { paths: ['/tmp/arena-browser'] });
const { chromium: playwright } = require(pwPath);
const Chromium = require(chrPath).default || require(chrPath);

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(HERE, rel);
  if (!full.startsWith(HERE) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const report = { browserVersion: browser.version(), checks: [], consoleErrors: [], pageErrors: [], failedRequests: [] };

function attachListeners(page) {
  page.on('console', (msg) => { if (msg.type() === 'error') report.consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => report.pageErrors.push(String(err)));
  page.on('requestfailed', (req) => report.failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`));
}

try {
  // 1. Desktop Genealogy checks
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  attachListeners(page);
  await page.goto(`${baseUrl}/genealogy-atlas.html`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#atlas-svg .node-hit');

  const l0Marks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '01-genealogy-l0-desktop.png') });

  // Verify L0 in-place cluster fan-out (Elmqvist & Fekete 2010 unbalanced drill-down) & mental-map preservation
  const spineBoxesBefore = await page.evaluate(() => [...document.querySelectorAll('.l0-spine-card')].map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.spineId, x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10 };
  }));
  await page.click('[data-fan-toggle="abraham-descendants"]');
  await page.click('[data-fan-toggle="house-of-david"]');
  await page.waitForTimeout(100);
  const fanMembersCount = await page.locator('#scene-root .fan-member').count();
  const l0FanMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const spineBoxesAfter = await page.evaluate(() => [...document.querySelectorAll('.l0-spine-card')].map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.spineId, x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10 };
  }));
  const spineMaxShiftPx = spineBoxesBefore.reduce((mx, b, i) => Math.max(mx, Math.abs(b.x - spineBoxesAfter[i].x), Math.abs(b.y - spineBoxesAfter[i].y)), 0);
  await page.click('#scene-root .fan-member');
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '09-genealogy-l0-fan-desktop.png') });
  await page.click('[data-fan-toggle="abraham-descendants"]');
  await page.click('[data-fan-toggle="house-of-david"]');

  await page.click('[data-view="tribes"]');
  await page.waitForTimeout(380);
  const vtAfterTribes = await page.evaluate(() => JSON.parse(JSON.stringify(window.__vtProbe || null)));
  const tribesMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  await page.click('#scene-root [data-pid="judah--gen-29-35"]');
  await page.waitForTimeout(80);
  const genealogyToCartoLink = await page.locator('#person-dossier a[href*="cartography-atlas.html#route=shvatim&tribe=judah"]').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '02-genealogy-tribes-desktop.png') });

  await page.click('[data-view="family"]');
  await page.waitForTimeout(380);
  const familyMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '03-genealogy-family-desktop.png') });

  // Verify prefers-reduced-motion bypasses startViewTransition cleanly
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const callsBeforeReduced = await page.evaluate(() => window.__vtProbe.calls);
  await page.click('[data-view="gospels"]');
  await page.waitForTimeout(120);
  const callsAfterReduced = await page.evaluate(() => window.__vtProbe.calls);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const gospelsMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '10-genealogy-gospels-desktop.png') });

  // Search & open L2 Dual-Tree
  await page.fill('#search-input', 'Авраам');
  await page.waitForTimeout(100);
  await page.click('#search-res [data-sr]');
  await page.waitForTimeout(380);
  const dualMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const vtProbeFinal = await page.evaluate(() => window.__vtProbe || null);

  const allUnder1500Cap = Math.max(l0Marks, l0FanMarks, tribesMarks, familyMarks, gospelsMarks, dualMarks) <= 1500;
  const srTableRows = await page.locator('#sr-table-body tr').count();
  const vtReducedMotionBypassed = callsAfterReduced === callsBeforeReduced;

  // Mobile Genealogy check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(150);
  const genealogyMobileNoOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '04-genealogy-dualtree-mobile.png') });

  report.checks.push({
    surface: 'genealogy-desktop',
    l0Marks, l0FanMarks, fanMembersCount, spineMaxShiftPx, tribesMarks, familyMarks, gospelsMarks, dualMarks,
    allUnder1500Cap,
    srTableRows,
    genealogyToCartoLinkPresent: genealogyToCartoLink === 1,
    vtSvgProbeAtTribes: vtAfterTribes,
    vtReducedMotionBypassed,
    vtProbeFinal,
    mobileNoHorizontalOverflow: genealogyMobileNoOverflow,
  });
  await page.close();

  // 2. Desktop Cartography checks
  const cpage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  attachListeners(cpage);
  await cpage.goto(`${baseUrl}/cartography-atlas.html`, { waitUntil: 'networkidle' });
  await cpage.waitForSelector('#labels-layer text');

  const saCount = await cpage.locator('#labels-layer text').count();
  const saOverlaps = await cpage.evaluate(() => {
    const boxes = [...document.querySelectorAll('#labels-layer text')].map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.dataset.labelId, x: r.left, y: r.top, w: r.width, h: r.height };
    });
    let hits = 0;
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) hits++;
      }
    }
    return hits;
  });
  await cpage.screenshot({ path: path.join(EVIDENCE_DIR, '05-carto-avraam-sa-desktop.png') });

  // Toggle Greedy vs SA
  await cpage.click('#pflp-btn');
  await cpage.waitForTimeout(100);
  const greedyCount = await cpage.locator('#labels-layer text').count();
  await cpage.click('#pflp-btn'); // back to SA
  await cpage.waitForTimeout(100);

  // Switch to Ishod & click corridor
  await cpage.click('[data-route="ishod"]');
  await cpage.waitForTimeout(150);
  const pihahirothPointCount = await cpage.locator('#markers-layer [data-place-id="pihahiroth"]').count();
  const corridorCount = await cpage.locator('#corridor-layer [data-corridor]').count();
  await cpage.click('#corridor-layer [data-corridor="PH-CAND-BALLAH"]');
  await cpage.waitForTimeout(120);
  const dossierOpen = await cpage.locator('#dossier-drawer.open').count();
  await cpage.screenshot({ path: path.join(EVIDENCE_DIR, '06-carto-ishod-corridors-desktop.png') });

  // Test Shvatim (13 tribal allotment regions + REF06 cross-link)
  await cpage.click('#dossier-close');
  await cpage.click('[data-route="shvatim"]');
  await cpage.waitForTimeout(150);
  const shvatimRegionCount = await cpage.locator('#regions-layer .tribe-region').count();
  await cpage.click('#regions-layer [data-region-id="judah"]');
  await cpage.waitForTimeout(120);
  const shvatimCrossLink = await cpage.locator('#dossier-body a[href*="genealogy-atlas.html#view=tribes"]').count();
  await cpage.screenshot({ path: path.join(EVIDENCE_DIR, '08-carto-shvatim-desktop.png') });

  // Test paper-fx toggle
  await cpage.click('#fx-btn');
  const fxHidden = await cpage.evaluate(() => getComputedStyle(document.querySelector('.paper-fx')).display === 'none');

  report.checks.push({
    surface: 'cartography-desktop',
    saCount,
    greedyCount,
    renderedScreenLabelOverlapsAtSa: saOverlaps,
    pihahirothPointCount,
    corridorCount,
    shvatimRegionCount,
    shvatimCrossLinkPresent: shvatimCrossLink === 1,
    dossierOpenedOnCorridorClick: dossierOpen === 1,
    paperFxToggleHidesFilter: fxHidden,
  });

  // Test bidirectional deep-link: cartography-atlas.html#route=shvatim&tribe=judah
  const dpage = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  attachListeners(dpage);
  await dpage.goto(`${baseUrl}/cartography-atlas.html#route=shvatim&tribe=judah`, { waitUntil: 'networkidle' });
  await dpage.waitForTimeout(120);
  const deepLinkOpenedJudah = await dpage.evaluate(() => ({
    title: document.getElementById('map-title')?.textContent,
    dossierOpen: document.getElementById('dossier-drawer')?.classList.contains('open'),
    dossierH2: document.querySelector('#dossier-body h2')?.textContent,
  }));
  await dpage.close();

  // Mobile Cartography
  await cpage.click('#dossier-close');
  await cpage.click('[data-route="avraam"]');
  await cpage.setViewportSize({ width: 390, height: 844 });
  await cpage.waitForTimeout(150);
  const cartoMobileNoOverflow = await cpage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await cpage.screenshot({ path: path.join(EVIDENCE_DIR, '07-carto-mobile.png') });
  await cpage.click('[data-route="shvatim"]');
  await cpage.waitForTimeout(100);
  const cartoMobileRouteSwitched = await cpage.evaluate(() => document.getElementById('map-title')?.textContent === '12 Колен Израиля');
  await cpage.close();

  report.checks.push({
    surface: 'mobile-and-deeplink',
    genealogyMobileNoOverflow,
    cartoMobileNoOverflow,
    cartoMobileRouteSwitched,
    deepLinkRoundTrip: deepLinkOpenedJudah,
  });

  report.ok =
    report.consoleErrors.length === 0 &&
    report.pageErrors.length === 0 &&
    report.failedRequests.length === 0 &&
    allUnder1500Cap &&
    fanMembersCount >= 16 &&
    spineMaxShiftPx === 0 &&
    srTableRows === 80 &&
    genealogyToCartoLink === 1 &&
    vtAfterTribes?.readyOk === 1 &&
    vtAfterTribes?.skippedOrErr === 0 &&
    vtReducedMotionBypassed &&
    vtProbeFinal?.readyOk === 3 &&
    vtProbeFinal?.skippedOrErr === 0 &&
    saOverlaps === 0 &&
    pihahirothPointCount === 0 &&
    corridorCount === 3 &&
    dossierOpen === 1 &&
    fxHidden === true &&
    shvatimRegionCount === 13 &&
    shvatimCrossLink === 1 &&
    saCount > greedyCount &&
    genealogyMobileNoOverflow &&
    cartoMobileNoOverflow &&
    cartoMobileRouteSwitched &&
    deepLinkOpenedJudah.dossierOpen === true &&
    deepLinkOpenedJudah.dossierH2 === 'Иуда';

  fs.writeFileSync(path.join(EVIDENCE_DIR, 'verify-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
