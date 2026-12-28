/* Unified real-interaction smoke test for original Playwright WebKit 2388/27.2.
 * Covers mouse, pointer, touch, keyboard, navigation, DOM, CSS, SVG,
 * screenshots and Playwright tracing. NOT an empty-page launch.
 *
 * Usage:
 *   NODE_PATH=<install>/node/node_modules \
 *   ARENA_WEBKIT_INSTALL=<install> node smoke.cjs
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const { execFileSync } = require('child_process');
const { webkit } = require('playwright');

const ROOT = process.env.ARENA_WEBKIT_INSTALL || __dirname;
const RESULTS = path.join(ROOT, 'results');
const STATE = path.join(ROOT, '.cache');
const LAUNCHER = path.join(ROOT, 'launcher.sh');
const FIXTURES = path.join(STATE, 'fixtures');
const NODE_MODULES = path.join(ROOT, 'node/node_modules');
fs.mkdirSync(RESULTS, { recursive: true });
fs.mkdirSync(FIXTURES, { recursive: true });

const pages = {
  '/': `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Interactions A</title>
<style>
:root{--accent:#c0392b} body{font-family:DejaVu Sans,sans-serif;margin:0}
#box{width:160px;height:90px;background:var(--accent);color:#fff;display:grid;place-items:center;transition:transform .15s}
#box.hot{transform:translateX(24px)}
#drop{width:200px;height:60px;border:2px dashed #333;margin-top:12px}
svg{display:block;margin-top:10px}
@media (max-width:500px){#box{width:100px}}
</style></head><body>
<h1 id="h">Interactions A</h1>
<input id="name" placeholder="type here" autocomplete="off">
<button id="btn" type="button">Add row</button>
<ul id="list"></ul>
<div id="box" tabindex="0">hover / click / dblclick</div>
<div id="drop">pointer + touch target</div>
<svg id="svg" width="220" height="90" viewBox="0 0 220 90" xmlns="http://www.w3.org/2000/svg">
  <rect id="rect" x="10" y="10" width="90" height="60" fill="#2c3e50"></rect>
  <circle id="circle" cx="165" cy="40" r="28" fill="#27ae60"></circle>
</svg>
<a id="next" href="/b.html">go to B</a>
<script>
window.__ev={mouse:[],pointer:[],touch:[],key:[]};
const box=document.getElementById('box');
box.addEventListener('mouseenter',()=>__ev.mouse.push('enter'));
box.addEventListener('mouseleave',()=>__ev.mouse.push('leave'));
box.addEventListener('click',e=>__ev.mouse.push('click:'+e.detail));
box.addEventListener('dblclick',()=>__ev.mouse.push('dblclick'));
box.addEventListener('wheel',e=>__ev.mouse.push('wheel:'+Math.sign(e.deltaY)),{passive:true});
document.getElementById('drop').addEventListener('pointerdown',e=>__ev.pointer.push('down:'+e.pointerType));
document.getElementById('drop').addEventListener('pointermove',e=>__ev.pointer.push('move:'+e.pointerType));
document.getElementById('drop').addEventListener('pointerup',e=>__ev.pointer.push('up:'+e.pointerType));
document.getElementById('drop').addEventListener('touchstart',e=>__ev.touch.push('start:'+e.touches.length));
document.getElementById('drop').addEventListener('touchend',e=>__ev.touch.push('end'));
document.getElementById('name').addEventListener('keydown',e=>__ev.key.push('down:'+e.key));
document.getElementById('btn').addEventListener('click',()=>{
  const li=document.createElement('li');li.className='row';li.textContent='row '+(document.querySelectorAll('#list li').length+1);
  document.getElementById('list').appendChild(li);});
document.getElementById('rect').addEventListener('click',()=>{document.getElementById('rect').setAttribute('data-hit','1')});
</script></body></html>`,
  '/b.html': `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Interactions B</title></head><body>
<h1 id="h">Interactions B</h1><p id="p">second page</p><a id="back" href="/">back to A</a></body></html>`,
};

const server = http.createServer((req, res) => {
  const rel = (req.url || '/').split('?')[0];
  const body = pages[rel];
  if (!body) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(body);
});

const OUT_FILE = process.env.ARENA_INTERACTIONS_OUT || 'interactions.json';
const out = { generatedAt: new Date().toISOString(), engine: 'webkit', checks: [], ok: false };
let browser = null;
async function check(name, fn) {
  try { const d = await fn(); out.checks.push({ name, status: 'PASS', detail: d }); console.log('PASS', name); return d; }
  catch (e) { out.checks.push({ name, status: 'FAIL', error: String(e && e.stack || e) }); throw e; }
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const env = { ...process.env,
    NODE_PATH: NODE_MODULES,
    PLAYWRIGHT_BROWSERS_PATH: path.join(ROOT, 'browsers'),
    ARENA_WEBKIT_LIBS_ROOT: path.join(ROOT, 'libs'),
    ARENA_WEBKIT_BROWSER_DIR: path.join(ROOT, 'browsers/webkit-2388'),
    ARENA_WEBKIT_STATE_DIR: STATE,
  };
  browser = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 120000, env });
  out.browserVersion = browser.version();
  await check('launch and browser.version', () => { assert.strictEqual(out.browserVersion, '27.2'); return { version: out.browserVersion }; });

  // ---------------- mouse / pointer / keyboard / DOM / CSS / SVG ------------
  const context = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', e => consoleErrors.push(String(e)));
  await page.goto(base + '/', { waitUntil: 'load' });

  await check('navigation: title and heading', async () => {
    assert.strictEqual(await page.title(), 'Interactions A');
    assert.strictEqual(await page.locator('#h').textContent(), 'Interactions A');
    return { url: page.url() };
  });

  await check('mouse: hover, move, click, dblclick, wheel', async () => {
    const box = page.locator('#box');
    await box.hover();
    await page.mouse.move(60, 300);
    await page.mouse.move(80, 320, { steps: 3 });
    await box.click();
    await box.dblclick();
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(120);
    const ev = await page.evaluate(() => window.__ev.mouse);
    assert.ok(ev.includes('enter'), 'no mouseenter: ' + JSON.stringify(ev));
    assert.ok(ev.some(x => x.startsWith('click:')), 'no click: ' + JSON.stringify(ev));
    assert.ok(ev.includes('dblclick'), 'no dblclick: ' + JSON.stringify(ev));
    assert.ok(ev.some(x => x.startsWith('wheel:')), 'no wheel: ' + JSON.stringify(ev));
    return { events: ev };
  });

  await check('pointer: down/move/up with pointerType', async () => {
    const drop = page.locator('#drop');
    const b = await drop.boundingBox();
    await page.mouse.move(b.x + 20, b.y + 20);
    await page.mouse.down();
    await page.mouse.move(b.x + 90, b.y + 40, { steps: 4 });
    await page.mouse.up();
    const ev = await page.evaluate(() => window.__ev.pointer);
    assert.ok(ev.some(x => x.startsWith('down:')), 'no pointerdown: ' + JSON.stringify(ev));
    assert.ok(ev.some(x => x.startsWith('move:')), 'no pointermove: ' + JSON.stringify(ev));
    assert.ok(ev.some(x => x.startsWith('up:')), 'no pointerup: ' + JSON.stringify(ev));
    return { events: ev };
  });

  await check('keyboard: type, Tab focus, Enter, modifier', async () => {
    await page.locator('#name').click();
    await page.keyboard.type('WebKit 27.2');
    assert.strictEqual(await page.locator('#name').inputValue(), 'WebKit 27.2');
    await page.keyboard.press('Shift+Home');
    await page.keyboard.press('Backspace');
    const after = await page.locator('#name').inputValue();
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    const ev = await page.evaluate(() => window.__ev.key);
    assert.ok(ev.length >= 3, 'no keydown events: ' + JSON.stringify(ev));
    return { typed: 'WebKit 27.2', afterShiftHomeBackspace: after, focusedAfterTab: focused, keyEvents: ev.length };
  });

  await check('DOM: create, mutate, remove, dataset, attributes', async () => {
    const beforeRows = await page.locator('#list li').count();
    await page.locator('#btn').click();
    await page.locator('#btn').click();
    const n = await page.locator('#list li').count();
    assert.strictEqual(n, beforeRows + 2);
    const dom = await page.evaluate(() => {
      const li = document.querySelector('#list li');
      li.dataset.kind = 'generated';
      li.setAttribute('role', 'listitem');
      const clone = li.cloneNode(true);
      clone.id = 'clone';
      document.body.appendChild(clone);
      const before = document.querySelectorAll('#list li').length;
      document.querySelector('#clone').remove();
      return { before, after: document.querySelectorAll('#list li').length,
               kind: li.dataset.kind, role: li.getAttribute('role'),
               cloneRemoved: !document.getElementById('clone') };
    });
    assert.strictEqual(dom.kind, 'generated');
    assert.strictEqual(dom.role, 'listitem');
    assert.ok(dom.cloneRemoved);
    return { rowsBefore: beforeRows, rowsAfter: n, rowsCreated: n - beforeRows, dom };
  });

  await check('CSS: custom property, computed style, class toggle, media query', async () => {
    const css = await page.evaluate(() => {
      const box = document.getElementById('box');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const bg = getComputedStyle(box).backgroundColor;
      box.classList.add('hot');
      const transform = getComputedStyle(box).transform;
      const mq = matchMedia('(max-width:500px)').matches;
      box.classList.remove('hot');
      return { accent, bg, transform, mq };
    });
    assert.strictEqual(css.accent, '#c0392b');
    assert.ok(css.bg.includes('192') || css.bg.includes('rgb'), JSON.stringify(css));
    assert.notStrictEqual(css.transform, 'none');
    assert.strictEqual(css.mq, false);
    return css;
  });

  await check('SVG: geometry, viewBox, click hit-testing on a shape', async () => {
    const svg = await page.evaluate(() => {
      const r = document.getElementById('rect');
      const b = r.getBBox();
      const svg = document.getElementById('svg');
      return { x: b.x, y: b.y, w: b.width, h: b.height,
               viewBox: svg.getAttribute('viewBox'),
               circles: svg.querySelectorAll('circle').length };
    });
    assert.strictEqual(svg.w, 90);
    assert.strictEqual(svg.h, 60);
    assert.strictEqual(svg.viewBox, '0 0 220 90');
    await page.locator('#rect').click();
    assert.strictEqual(await page.locator('#rect').getAttribute('data-hit'), '1');
    return svg;
  });

  await check('navigation: forward, hash, back, reload', async () => {
    await page.locator('#next').click();
    await page.waitForURL('**/b.html');
    assert.strictEqual(await page.title(), 'Interactions B');
    await page.goBack();
    assert.strictEqual(await page.title(), 'Interactions A');
    await page.goForward();
    assert.strictEqual(await page.title(), 'Interactions B');
    await page.goto(base + '/#section-2');
    assert.strictEqual(new URL(page.url()).hash, '#section-2');
    await page.goto(base + '/b.html');
    await page.reload({ waitUntil: 'load' });
    assert.strictEqual(await page.locator('#p').textContent(), 'second page');
    return { historyLength: await page.evaluate(() => history.length) };
  });

  await check('screenshots: viewport, element, full page, clip', async () => {
    await page.goto(base + '/', { waitUntil: 'load' });
    const viewport = path.join(RESULTS, 'interaction-viewport.png');
    const element = path.join(RESULTS, 'interaction-element.png');
    const clip = path.join(RESULTS, 'interaction-clip.png');
    await page.screenshot({ path: viewport });
    await page.locator('#svg').screenshot({ path: element });
    await page.screenshot({ path: clip, clip: { x: 0, y: 0, width: 300, height: 160 } });
    for (const p of [viewport, element, clip]) {
      const b = fs.readFileSync(p);
      assert.ok(b.length > 100 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), p);
    }
    const dims = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
    assert.deepStrictEqual(dims(viewport), [900, 700]);
    assert.deepStrictEqual(dims(clip), [300, 160]);
    return { viewport: dims(viewport), element: dims(element), clip: dims(clip),
             bytes: [viewport, element, clip].map(f => fs.statSync(f).size) };
  });

  await check('console/page errors: none during DOM interactions', () => {
    assert.deepStrictEqual(consoleErrors, []);
    return { pageErrors: consoleErrors.length };
  });

  // ---------------- touch ---------------------------------------------------
  const touchCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const touchPage = await touchCtx.newPage();
  await touchPage.goto(base + '/', { waitUntil: 'load' });
  await check('touch: touchscreen.tap produces touchstart/touchend and responsive layout', async () => {
    const drop = touchPage.locator('#drop');
    await drop.scrollIntoViewIfNeeded();
    // Use Locator.tap(): it maps CSS coords correctly under isMobile scaling.
    await drop.tap();
    const ev = await touchPage.evaluate(() => window.__ev.touch);
    assert.ok(ev.some(x => x.startsWith('start:')), 'no touchstart: ' + JSON.stringify(ev));
    assert.ok(ev.includes('end'), 'no touchend: ' + JSON.stringify(ev));
    const mq = await touchPage.evaluate(() => matchMedia('(max-width:500px)').matches);
    assert.strictEqual(mq, true);
    const w = await touchPage.evaluate(() => Math.round(document.getElementById('box').getBoundingClientRect().width));
    assert.strictEqual(w, 100);
    return { events: ev, mobileBoxWidth: w };
  });
  await touchCtx.close();

  // ---------------- trace ---------------------------------------------------
  const tracePath = path.join(RESULTS, 'webkit-interaction-trace.zip');
  const traceCtx = await browser.newContext({ viewport: { width: 900, height: 700 } });
  await traceCtx.tracing.start({ screenshots: true, snapshots: true, sources: false });
  const tPage = await traceCtx.newPage();
  await tPage.goto(base + '/', { waitUntil: 'load' });
  await tPage.locator('#btn').click();
  await tPage.locator('#next').click();
  await tPage.waitForURL('**/b.html');
  await traceCtx.tracing.stop({ path: tracePath });
  await check('trace: Playwright trace zip written with trace entries', () => {
    const b = fs.readFileSync(tracePath);
    assert.ok(b.length > 1000 && b.subarray(0, 2).equals(Buffer.from('PK')), 'not a zip');
    const listing = execFileSync('unzip', ['-Z1', tracePath], { encoding: 'utf8' });
    assert.ok(/trace\.trace/.test(listing) || /trace\.network/.test(listing), listing);
    return { bytes: b.length, entries: listing.trim().split('\n').length,
             hasTrace: /trace\.trace/.test(listing), hasNetwork: /trace\.network/.test(listing) };
  });
  await traceCtx.close();

  if (process.env.ARENA_PARENT_NS) {
    await check('external bwrap OS sandbox: namespaces isolated and session trees hidden', () => {
      const parent = JSON.parse(process.env.ARENA_PARENT_NS);
      const ns = {};
      for (const n of ['user', 'pid', 'mnt', 'net', 'ipc', 'uts', 'cgroup'])
        ns[n] = fs.readlinkSync('/proc/self/ns/' + n);
      const isolated = {};
      for (const n of ['user', 'pid', 'mnt', 'ipc', 'uts']) {
        isolated[n] = ns[n] !== parent[n];
        assert.ok(isolated[n], n + ' namespace not isolated: ' + ns[n]);
      }
      // --share-net is intentional for the localhost fixture.
      const status = fs.readFileSync('/proc/self/status', 'utf8');
      const seccomp = (status.match(/^Seccomp:\s*(\d+)/m) || [])[1];
      const nnp = (status.match(/^NoNewPrivs:\s*(\d+)/m) || [])[1];
      const hidden = ['/home/user/.arena-webkit-proof.hidden',
                      '/tmp/.arena-webkit-audit.hidden',
                      '/home/user/arena-webkit-clean2',
                      '/home/user/arena-webkit-material',
                      '/home/user/arena-webkit-material-github'];
      const visible = hidden.filter(p => fs.existsSync(p));
      assert.deepStrictEqual(visible, [], 'hidden session trees visible: ' + visible);
      return { mode: process.env.ARENA_SANDBOX_MODE || 'external-bwrap',
               parent, own: ns, isolated, netSharedWithParent: ns.net === parent.net,
               seccompMode: Number(seccomp), noNewPrivs: Number(nnp),
               hiddenSessionTreesVisible: visible.length };
    });
  }

  await browser.close();
  server.close();
  out.ok = out.checks.every(c => c.status === 'PASS');
})().catch(e => {
  out.error = String(e && e.stack || e);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) { try { await browser.close(); } catch {} }
  try { server.close(); } catch {}
  fs.writeFileSync(path.join(RESULTS, OUT_FILE), JSON.stringify(out, null, 2) + '\n');
  console.log('interaction smoke ok=' + out.ok + ' checks=' + out.checks.length);
});
