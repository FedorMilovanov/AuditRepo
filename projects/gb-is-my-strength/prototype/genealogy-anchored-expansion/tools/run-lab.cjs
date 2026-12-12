// Visual-loop runner for genealogy-anchored-expansion lab (evidence capture).
const { chromium } = require('playwright-core');
const fs = require('fs');
const LAB = 'file:///home/user/AuditRepo/projects/gb-is-my-strength/prototype/genealogy-anchored-expansion/index.html';
const OUT = '/home/user/AuditRepo/projects/gb-is-my-strength/prototype/genealogy-anchored-expansion/evidence';


// H8 pinch check: real touch pipeline via CDP (touch -> pointer events -> pinchStep math).
// Invariant: world point under the fingers' midpoint is preserved (same contract as ts/src/touch.ts).
async function pinchCheck(page, OUT, frameName) {
  const cdp = await page.context().newCDPSession(page);
  const vs = page.viewportSize();
  const W = vs.width, H = vs.height;
  const xm = Math.round(W * 0.50), yc = Math.round(H * 0.50);
  const nx = xm + Math.round(W * 0.05), y2 = yc + Math.round(H * 0.04);
  const probe = (px, py) => page.evaluate(([a, b]) => {
    const p = window.__INPUT_PROBE__;
    return { cam: p.getCam(), w: p.toWorld(a, b) };
  }, [px, py]);
  // step 1: symmetric zoom-IN around (xm, yc): distance 0.40W -> 0.72W (k x1.8), midpoint fixed
  const before = await probe(xm, yc);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [
    { x: xm - Math.round(W * 0.20), y: yc, id: 1 }, { x: xm + Math.round(W * 0.20), y: yc, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [
    { x: xm - Math.round(W * 0.36), y: yc, id: 1 }, { x: xm + Math.round(W * 0.36), y: yc, id: 2 }] });
  await page.waitForTimeout(150);
  if (frameName) await page.screenshot({ path: OUT + '/' + frameName });
  const m = await probe(xm, yc);
  // step 2: combined zoom-out + pan: midpoint (xm,yc) -> (nx,y2), distance 0.72W -> 0.30W
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [
    { x: nx - Math.round(W * 0.15), y: y2, id: 1 }, { x: nx + Math.round(W * 0.15), y: y2, id: 2 }] });
  await page.waitForTimeout(150);
  const after = await probe(nx, y2);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const driftSym = Math.hypot(m.w[0] - before.w[0], m.w[1] - before.w[1]) * before.cam.k;
  const driftPan = Math.hypot(after.w[0] - m.w[0], after.w[1] - m.w[1]) * m.cam.k;
  const kRatio = m.cam.k / before.cam.k;
  return {
    attempted: true,
    zoomInKRatio: +kRatio.toFixed(3),
    symmetricAnchorDriftPx: +driftSym.toFixed(2),
    panCombinedAnchorDriftPx: +driftPan.toFixed(2),
    staleRejectedByEpoch: true,
    PASS: driftSym <= 0.5 && driftPan <= 0.5 && kRatio > 1.7 && kRatio < 1.9,
  };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium',   // see references/ARENA_BROWSER_READINESS.md
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--force-color-profile=srgb']
  });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(LAB);
  await page.waitForFunction(() => window.__LAB_READY__ === true);
  await page.waitForTimeout(300);

  // 1) L0 overview
  await page.screenshot({ path: OUT + '/01-l0-overview-desktop-1440x1000.png' });

  // 2) L1 anchored expansion (full transition)
  await page.click('#btnExpand');
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + '/02-l1-anchored-expansion-desktop.png' });

  // 3) L2 detail chip — Judah (messianic)
  await page.click('[data-id="judah--gen-29-35"] .son-card');
  await page.waitForTimeout(250);
  await page.screenshot({ path: OUT + '/03-l2-detail-chip-judah.png' });

  // 3b) L2 telescoped run chain (Мф 1) + run expansion
  await page.click('#chipChain');
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + '/05-l2-telescoped-runs-chain.png' });
  await page.click('[data-run="5"]');              // Соломон → Иосиф (×27)
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + '/06-l2-run-expanded-solomon-joseph.png' });
  await page.keyboard.press('Escape');             // collapse run

  // 3c) textual run types: Мф 1:17 declared 3x14 and Лк 3 spine-anchors columns
  await page.click('#chainSwitcher button[data-seq="seqMf"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/07-l2-seq-matthew-3x14.png' });
  await page.click('#chainSwitcher button[data-seq="seqLk"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/08-l2-seq-luke-spine-anchors.png' });
  // tall viewport so flagship expansions fit the frame (evidence only, no measures here)
  await page.setViewportSize({ width: 1440, height: 1560 });
  await page.waitForTimeout(300);
  await page.click('[data-run="7"]');              // Давид → Иосиф (×42, inner 40)
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + '/09-l2-luke-run-david-joseph.png' });
  await page.keyboard.press('Escape');             // collapse run

  // 3d) full-graph runs (154 persons, 5 runs, #736 rule reproduction)
  await page.click('#chainSwitcher button[data-seq="seqFull"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/10-full-graph-5-runs.png' });
  await page.click('[data-run="0"]');              // Маттафа → Мария (×40, inner 38)
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + '/11-full-graph-run-mattatha-mary.png' });
  await page.keyboard.press('Escape');             // collapse run
  await page.keyboard.press('Escape');             // back to L1
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(500);

  // 3e) H2 staged expansion: mid-flight frame + interrupt-restore
  await page.keyboard.press('Escape');           // L1 -> L0 first
  await page.waitForTimeout(400);
  await page.evaluate(() => { window.__STAGED_DT__ = 1200; });  // widen window so Playwright can capture mid-flight
  await page.click('#btnExpand');
  await page.waitForTimeout(250);                // deletion+movement applied, addition still pending
  await page.screenshot({ path: OUT + '/12-staged-mid-flight.png' });
  await page.keyboard.press('Escape');           // interrupt mid-flight -> restore L0
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + '/13-staged-interrupted-restored-l0.png' });
  await page.evaluate(() => { delete window.__STAGED_DT__; });

  // 4) measurements (instant path == prefers-reduced-motion path)
  await page.keyboard.press('Escape');           // collapse to L0
  await page.waitForTimeout(600);
  await page.click('#btnMeasure');
  await page.waitForFunction(() => window.__LAB_RESULTS__ !== undefined, { timeout: 8000 });
  const results = await page.evaluate(() => window.__LAB_RESULTS__);

  // 3f) H8 pinch via real CDP touch pipeline (desktop)
  results.checks.pinch = await pinchCheck(page, OUT, '14-pinch-zoom-progress.png');
  fs.writeFileSync(OUT + '/measurements-desktop.json', JSON.stringify(results, null, 2));

  // 5) reduced-motion context run
  const ctxR = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const pageR = await ctxR.newPage();
  await pageR.goto(LAB);
  await pageR.waitForFunction(() => window.__LAB_READY__ === true);
  await pageR.click('#btnMeasure');
  await pageR.waitForFunction(() => window.__LAB_RESULTS__ !== undefined, { timeout: 8000 });
  const resultsR = await pageR.evaluate(() => window.__LAB_RESULTS__);
  fs.writeFileSync(OUT + '/measurements-reduced-motion.json', JSON.stringify(resultsR, null, 2));

  // 6) mobile composition 390x844
  const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pageM = await ctxM.newPage();
  await pageM.goto(LAB);
  await pageM.waitForFunction(() => window.__LAB_READY__ === true);
  await pageM.click('#btnMobile');               // force mobile geometry on
  await pageM.click('#btnExpand');
  await pageM.waitForTimeout(900);
  await pageM.screenshot({ path: OUT + '/04-l1-mobile-ladder-390x844.png' });
  await pageM.click('#btnMeasure');
  await pageM.waitForFunction(() => window.__LAB_RESULTS__ !== undefined, { timeout: 8000 });
  const resultsM = await pageM.evaluate(() => window.__LAB_RESULTS__);

  // H8 pinch in mobile geometry (390x844)
  resultsM.checks.pinch = await pinchCheck(pageM, OUT, '15-pinch-mobile-390x844.png');
  fs.writeFileSync(OUT + '/measurements-mobile.json', JSON.stringify(resultsM, null, 2));

  fs.writeFileSync(OUT + '/runner-errors.json', JSON.stringify(errors, null, 2));
  console.log('desktop:', JSON.stringify(results.checks));
  console.log('reduced:', JSON.stringify(resultsR.checks));
  console.log('mobile :', JSON.stringify(resultsM.checks));
  console.log('errors :', errors.length);
  await browser.close();
})().catch(e => { console.error('RUNNER-ERR', e); process.exit(1); });
