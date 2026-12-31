/* ce-history.cjs — CE-H: pushState/popstate history-sync + focus-return scenario.
 * GRANDMASTER wave 26. Verifies the NEW history sync of #2536 head 16929cb
 * (its commit: "add pushState/popstate history sync, pin all L0 fanPreviewIds")
 * against the yakor focus-return/continuity contract (checkFocusReturn semantics).
 *
 * Scenario (WebKit 27.2, own build of exact SHA 16929cb):
 *   1. L0 -> open cluster (L1) -> open person (L2); record level/camera/focus.
 *   2. history.back() -> level must return L1, camera byte-preserved, focus on
 *      the opener that opened L2 (or never lost to <body>).
 *   3. history.back() again -> level must return L0, camera preserved.
 *   4. Forward -> level/camera restored again.
 *   5. Escape from L2 -> returns to L1 + focus on opener (measured RISMER
 *      проход 13 contract: scene preserved, camera byte-exact, focus on opener).
 * Usage: NODE_PATH=<install>/node/node_modules ARENA_WEBKIT_INSTALL=<install> \
 *        DIST_DIR=/tmp/gb-cand2/dist node ce-history.cjs
 */
const fs = require('fs'), path = require('path'), http = require('http');
const { webkit } = require('playwright');
const INSTALL = process.env.ARENA_WEBKIT_INSTALL, DIST = process.env.DIST_DIR;
const LAUNCHER = path.join(INSTALL, 'launcher.sh');
const OUT = process.env.OUT_JSON || '/tmp/ce-probe/ce-history-result.json';
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.woff':'font/woff' };
function serve(root){ return http.createServer((req,res)=>{ let p=decodeURIComponent((req.url||'/').split('?')[0]); let f=path.join(root,p);
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); if(!fs.existsSync(f)) f=path.join(root,p,'index.html');
  if(!fs.existsSync(f)){res.statusCode=404;return res.end('nf');} res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(res); }); }
const out = { tool: 'ce-history', dist: DIST, startedAt: new Date().toISOString(), checks: {} };
const state = () => ({
  level: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-level'),
  sceneLevel: document.querySelector('[data-g09-scene-level]')?.getAttribute('data-g09-scene-level'),
  cluster: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-cluster'),
  camera: (() => { const z = document.querySelector('[data-g09-camera-zoom]');
    return z ? `${z.getAttribute('data-g09-camera-x')},${z.getAttribute('data-g09-camera-y')},k${z.getAttribute('data-g09-camera-zoom')}` : null; })(),
  focusId: document.activeElement?.id || null,
  focusTag: document.activeElement?.tagName || null,
  focusAttr: document.activeElement?.getAttribute?.('data-g09-tribe-son') || document.activeElement?.getAttribute?.('data-g09-family-person') || document.activeElement?.getAttribute?.('data-g09-fan-person') || null,
  historyLength: window.history.length,
  url: location.href,
});
(async () => {
  const server = serve(DIST); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const env = { ...process.env, NODE_PATH: path.join(INSTALL, 'node/node_modules'), PLAYWRIGHT_BROWSERS_PATH: path.join(INSTALL, 'browsers'),
    ARENA_WEBKIT_LIBS_ROOT: path.join(INSTALL, 'libs'), ARENA_WEBKIT_BROWSER_DIR: path.join(INSTALL, 'browsers/webkit-2388'), ARENA_WEBKIT_STATE_DIR: path.join(INSTALL, '.cache') };
  const browser = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 180000, env });
  out.browserVersion = browser.version();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await ctx.newPage();
  await p.goto(`${base}/rodosloviye/?atlas=svg`, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForSelector('[data-g09-spatial]', { timeout: 30000 });
  await p.waitForTimeout(800);
  const jclick = async (el) => { try { await el.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true }))); } catch (e) {} };
  const snap = () => p.evaluate(state);
  out.checks['H0-initial'] = await snap();
  // open cluster L1
  for (const el of await p.$$('[data-g09-quick-cluster]')) { const t=(await el.textContent())||''; if(/Авраам/i.test(t)){ await jclick(el); break; } }
  await p.waitForTimeout(900);
  out.checks['H1-cluster-open'] = await snap();
  // open person L2
  const person = await p.$('[data-g09-family-person], [data-g09-tribe-son], [data-g09-fan-person]');
  if (person) { await jclick(person); await p.waitForTimeout(900); }
  out.checks['H2-person-open'] = await snap();
  // Escape from L2
  await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  out.checks['H3-after-escape'] = await snap();
  // re-open L2 then use history.back()
  const person2 = await p.$('[data-g09-family-person], [data-g09-tribe-son], [data-g09-fan-person]');
  if (person2) { await jclick(person2); await p.waitForTimeout(900); }
  out.checks['H4-person-reopen'] = await snap();
  await p.goBack(); await p.waitForTimeout(900);
  out.checks['H5-history-back-1'] = await snap();
  await p.goBack(); await p.waitForTimeout(900);
  out.checks['H6-history-back-2'] = await snap();
  await p.goForward(); await p.waitForTimeout(900);
  out.checks['H7-history-forward'] = await snap();
  // --- wave 32 extension: APP-Back (in-app «← Назад» button [data-g09-back]) ---
  // Their #798 scenario: L1 (cluster) -> L2 (person) -> app Back must return to L1,
  // then app Back again to L0. Start from whatever state, open cluster first.
  for (const el of await p.$$('[data-g09-quick-cluster]')) { const t=(await el.textContent())||''; if(/Авраам/i.test(t)){ await jclick(el); break; } }
  await p.waitForTimeout(900);
  out.checks['A0-cluster-before-appback'] = await snap();
  const person3 = await p.$('[data-g09-family-person], [data-g09-tribe-son], [data-g09-fan-person]');
  if (person3) { await jclick(person3); await p.waitForTimeout(900); }
  out.checks['A1-person-reopen-before-appback'] = await snap();
  // app-Back phase FIRST (wave 35 fix: R1 reload must NOT sit between A1 and A2 —
  // it changes level/camera and corrupts the app-Back verdict; see r33 errata)
  const appBack = await p.$('[data-g09-back]');
  if (appBack) { await jclick(appBack); await p.waitForTimeout(900); }
  out.checks['A2-after-app-back-1'] = await snap();
  const appBack2 = await p.$('[data-g09-back]');
  if (appBack2) { await jclick(appBack2); await p.waitForTimeout(900); }
  out.checks['A3-after-app-back-2'] = await snap();
  const appBack3 = await p.$('[data-g09-back]');
  if (appBack3) { await jclick(appBack3); await p.waitForTimeout(900); }
  out.checks['A4-after-app-back-3'] = await snap();
  // wave 33 extension: L2 reload (their PR #2601 claim: reload preserves URL/history/activePersonId/camera)
  // Moved AFTER the app-Back chain in wave 35 (r33 errata: it previously corrupted A2).
  // Re-open person first so the reload starts from a real L2.
  const person4 = await p.$('[data-g09-family-person], [data-g09-tribe-son], [data-g09-fan-person]');
  if (person4) { await jclick(person4); await p.waitForTimeout(900); }
  out.checks['R0-person-before-reload'] = await snap();
  const hrefBefore = await p.evaluate(() => location.href);
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(1500);
  out.checks['R1-after-l2-reload'] = await snap();
  out.checks['R1-after-l2-reload'].hrefBefore = hrefBefore;
  out.checks['R1-after-l2-reload'].hrefAfter = await p.evaluate(() => location.href);
  // explicit verdicts
  const cam = (k) => out.checks[k] && out.checks[k].camera;
  out.verdicts = {
    browserBackSkipsL1: out.checks['H5-history-back-1'] && out.checks['H5-history-back-1'].level === 'l0' ? 'YES (l2->l0, L1 skipped)' : 'NO',
    cameraOnBrowserBack: cam('H4-person-reopen') === cam('H5-history-back-1') ? 'PRESERVED byte-exact' : `RESET (${cam('H4-person-reopen')} -> ${cam('H5-history-back-1')})`,
    cameraOnEscape: cam('H2-person-open') === cam('H3-after-escape') ? 'PRESERVED byte-exact' : `CHANGED (${cam('H2-person-open')} -> ${cam('H3-after-escape')})`,
    cameraOnAppBack1: out.checks['A2-after-app-back-1'] && out.checks['A1-person-reopen-before-appback'] ? (cam('A1-person-reopen-before-appback') === cam('A2-after-app-back-1') ? 'PRESERVED byte-exact' : `CHANGED (${cam('A1-person-reopen-before-appback')} -> ${cam('A2-after-app-back-1')})`) : 'N/A',
    appBackLevelChain: ['A2-after-app-back-1','A3-after-app-back-2','A4-after-app-back-3'].map(k => out.checks[k] ? out.checks[k].level : 'N/A').join(' -> '),
    focusAfterBrowserBack: out.checks['H5-history-back-1'] ? out.checks['H5-history-back-1'].focusTag : null,
    focusAfterAppBack1: out.checks['A2-after-app-back-1'] ? out.checks['A2-after-app-back-1'].focusTag : null,
  };
  await browser.close(); server.close();
  out.finishedAt = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('FATAL', e); process.exit(1); });
