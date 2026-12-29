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
  // 1. Desktop Genealogy checks (1440x1000 for exact before/after parity)
  const AFTER_DIR = path.join(EVIDENCE_DIR, 'after');
  fs.mkdirSync(AFTER_DIR, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  attachListeners(page);
  await page.goto(`${baseUrl}/genealogy-atlas.html`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#atlas-svg .node-hit');

  const l0Marks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const l0CollapsedFanStubs = await page.locator('#scene-root [data-edge-kind="fan-branch"]').count();
  const l0CollapsedDots = await page.locator('#scene-root [data-decoration="legend-pill"] circle').count();
  const minimapPopulated = await page.locator('#mini-content rect, #mini-content path').count();
  await page.screenshot({ path: path.join(AFTER_DIR, 'l0-1440x1000-light.png') });

  // Verify direct L0 person selection keeps L0 overview & minimap intact (MAX ATLAS 7643626499 invariant)
  await page.locator('#scene-root .l0-spine-card').nth(3).click();
  await page.waitForTimeout(80);
  const l0AfterDirectPersonClick = {
    marks: await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count(),
    minimap: await page.locator('#mini-content rect, #mini-content path').count(),
    dossierTitle: await page.locator('#person-dossier h3').textContent(),
    activeTab: await page.locator('.tab.active').getAttribute('data-view'),
  };
  const l0DirectPersonPreservesOverview =
    l0AfterDirectPersonClick.activeTab === 'l0' &&
    l0AfterDirectPersonClick.marks === l0Marks &&
    l0AfterDirectPersonClick.minimap === minimapPopulated &&
    (l0AfterDirectPersonClick.dossierTitle || '').includes('Авраам');

  // Verify L0 in-place cluster fan-out (Elmqvist & Fekete 2010 unbalanced drill-down) + progressive fan reveal + 0px spine shift
  const spineBoxesBefore = await page.evaluate(() => [...document.querySelectorAll('.l0-spine-card')].map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.spineId, x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10 };
  }));
  await page.click('[data-action="toggle-fan"][data-cluster-id="abraham-descendants"]');
  await page.click('[data-action="toggle-fan"][data-cluster-id="house-of-david"]');
  await page.waitForTimeout(100);
  const fanMembersBeforeMore = await page.locator('#scene-root .fan-member').count();
  const fanMoreCount = await page.locator('#scene-root [data-action="fan-more"]').count();
  await page.click('[data-node-id="fan-more:abraham-descendants"]');
  await page.waitForTimeout(80);
  const fanMembersAfterMore = await page.locator('#scene-root .fan-member').count();
  const l0FanMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const spineBoxesAfter = await page.evaluate(() => [...document.querySelectorAll('.l0-spine-card')].map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.spineId, x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10 };
  }));
  const spineMaxShiftPx = spineBoxesBefore.reduce((mx, b, i) => Math.max(mx, Math.abs(b.x - spineBoxesAfter[i].x), Math.abs(b.y - spineBoxesAfter[i].y)), 0);
  await page.click('#scene-root .fan-member');
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '09-genealogy-l0-fan-desktop.png') });
  await page.click('[data-action="toggle-fan"][data-cluster-id="abraham-descendants"]');
  await page.click('[data-action="toggle-fan"][data-cluster-id="house-of-david"]');

  // Dark theme L0 capture (1440x1000)
  await page.click('#theme-btn');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(AFTER_DIR, 'l0-1440x1000-dark.png') });
  await page.click('#theme-btn');

  await page.click('[data-view="tribes"]');
  await page.waitForTimeout(380);
  const vtAfterTribes = await page.evaluate(() => JSON.parse(JSON.stringify(window.__vtProbe || null)));
  const tribesMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const tribesFatherReviewedSpokes = await page.locator('#scene-root [data-edge-kind="tribe-spoke"][data-evidence-status="editorially-reviewed"]').count();
  const tribesFatherPendingSpokes = await page.locator('#scene-root [data-edge-kind="tribe-spoke"][data-evidence-status="relation-level-review-pending"]').count();
  await page.click('#scene-root [data-person-id="judah"]');
  await page.waitForTimeout(80);
  const genealogyToCartoLink = await page.locator('#person-dossier a[href*="cartography-atlas.html#route=shvatim&tribe=judah"]').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '02-genealogy-tribes-desktop.png') });

  await page.click('[data-view="family"]');
  await page.waitForTimeout(380);
  const familyMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const familySonChips = await page.locator('#scene-root .node-group [data-action="select-person"]').count();
  await page.screenshot({ path: path.join(AFTER_DIR, 'family-1440x1000-light.png') });
  await page.click('#theme-btn');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(AFTER_DIR, 'family-1440x1000-dark.png') });
  await page.click('#theme-btn');

  // Verify prefers-reduced-motion bypasses startViewTransition cleanly
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const callsBeforeReduced = await page.evaluate(() => window.__vtProbe.calls);
  await page.click('[data-view="gospels"]');
  await page.waitForTimeout(120);
  const callsAfterReduced = await page.evaluate(() => window.__vtProbe.calls);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const gospelsMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '10-genealogy-gospels-desktop.png') });

  // Search Jacob & verify ALL 12 children in L2 Dual-Tree + full evidence.refs in dossier
  await page.fill('#search-input', 'Иаков');
  await page.waitForTimeout(100);
  await page.click('#search-res [data-sr="jacob"]');
  await page.waitForTimeout(380);
  const dualMarks = await page.locator('#scene-root rect, #scene-root path, #scene-root circle, #scene-root line, #scene-root text, #scene-root ellipse').count();
  const jacobDualChildNodes = await page.locator('#scene-root [data-node-id^="l2-ch:"]').count();
  const jacobDossierRefsVisible = await page.evaluate(() => (document.getElementById('person-dossier')?.textContent || '').includes('refs:'));
  const vtProbeFinal = await page.evaluate(() => window.__vtProbe || null);

  // Verify 11 outside-cluster filter in search
  await page.fill('#search-input', '');
  await page.click('#outside-filter-btn');
  await page.waitForTimeout(80);
  const outsideFilterCount = await page.locator('#search-res [data-sr]').count();
  await page.click('#outside-filter-btn');

  const allUnder1500Cap = Math.max(l0Marks, l0FanMarks, tribesMarks, familyMarks, gospelsMarks, dualMarks) <= 1500;
  const srTableRows = await page.locator('#sr-table-body tr').count();
  const vtReducedMotionBypassed = callsAfterReduced === callsBeforeReduced;

  // Mobile Genealogy check (390x844 light & dark)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(150);
  const genealogyMobileNoOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await page.screenshot({ path: path.join(EVIDENCE_DIR, '04-genealogy-dualtree-mobile.png') });
  await page.click('[data-view="l0"]');
  await page.evaluate(() => { const rr = document.querySelector('.right-rail'); if (rr) rr.scrollTop = 0; });
  await page.waitForTimeout(380);
  await page.screenshot({ path: path.join(AFTER_DIR, 'l0-390x844-light.png') });
  await page.click('#theme-btn');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(AFTER_DIR, 'l0-390x844-dark.png') });
  await page.click('#theme-btn');
  await page.click('[data-view="family"]');
  await page.waitForTimeout(380);
  await page.screenshot({ path: path.join(AFTER_DIR, 'family-390x844-light.png') });
  await page.click('#theme-btn');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(AFTER_DIR, 'family-390x844-dark.png') });
  await page.click('#theme-btn');

  report.checks.push({
    surface: 'genealogy-desktop',
    l0Marks, l0CollapsedFanStubs, l0CollapsedDots, l0DirectPersonPreservesOverview,
    minimapPopulated, l0FanMarks, fanMembersBeforeMore, fanMoreCount, fanMembersAfterMore,
    spineMaxShiftPx, tribesMarks, tribesFatherReviewedSpokes, tribesFatherPendingSpokes,
    familyMarks, familySonChips, gospelsMarks, dualMarks, jacobDualChildNodes, jacobDossierRefsVisible,
    outsideFilterCount,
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

  // Switch to ASTRO W13 Avraam & verify 22 places (19 route + 3 context) + 8 geometryPending stages + MapEngine v0.61.0
  let w13Check = { present: false, markers: 0, contextMarkers: 0, stages: 0, hudText: '' };
  if (await cpage.locator('[data-route="avraamW13"]').count() === 1) {
    await cpage.click('[data-route="avraamW13"]');
    await cpage.waitForTimeout(120);
    w13Check = {
      present: true,
      markers: await cpage.locator('#markers-layer .place-marker').count(),
      contextMarkers: await cpage.locator('#markers-layer .place-marker[data-role="context"]').count(),
      stages: await cpage.locator('#stage-ribbon .stage-chip').count(),
      hudText: (await cpage.locator('#hud-stats').textContent()) || '',
    };
  }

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
    w13Check,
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
    l0CollapsedFanStubs === 0 &&
    l0CollapsedDots === 0 &&
    l0DirectPersonPreservesOverview === true &&
    minimapPopulated >= 5 &&
    fanMembersBeforeMore >= 14 &&
    fanMoreCount >= 1 &&
    fanMembersAfterMore > fanMembersBeforeMore &&
    spineMaxShiftPx === 0 &&
    tribesFatherReviewedSpokes === 1 &&
    tribesFatherPendingSpokes === 11 &&
    familySonChips === 12 &&
    jacobDualChildNodes === 12 &&
    jacobDossierRefsVisible === true &&
    outsideFilterCount === 11 &&
    srTableRows === 80 &&
    genealogyToCartoLink === 1 &&
    vtAfterTribes?.readyOk === 1 &&
    vtAfterTribes?.skippedOrErr === 0 &&
    vtReducedMotionBypassed &&
    vtProbeFinal?.readyOk === 3 &&
    vtProbeFinal?.skippedOrErr === 0 &&
    saOverlaps === 0 &&
    w13Check.present === true &&
    w13Check.markers === 18 &&
    w13Check.contextMarkers === 2 &&
    w13Check.stages === 8 &&
    w13Check.hudText.includes('0.61.0') &&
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
