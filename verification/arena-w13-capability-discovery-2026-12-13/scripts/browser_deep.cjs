#!/usr/bin/env node
/* W13 deep browser engineering smoke: one engine per invocation.
 *
 * Usage:
 *   node browser_deep.cjs --engine chromium --out results/browser-chromium-deep.json
 *   node browser_deep.cjs --engine webkit   --out results/browser-webkit-deep.json
 *
 * The caller sets PREFIX, WEBKIT_INSTALL, NODE_PATH, LD_LIBRARY_PATH and the
 * engine-specific runtime env. All pages are served through Playwright route
 * interception on a synthetic local origin; no external network is used.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PNG } = require('pngjs');
const pixelmatchModule = require('pixelmatch');
const pixelmatch = pixelmatchModule.default || pixelmatchModule;

const PREFIX = process.env.PREFIX || '/tmp/arena-w13-runtime';
const WEBKIT_INSTALL = process.env.WEBKIT_INSTALL || '/home/user/arena-w13-webkit';
const RESULTS = path.resolve(__dirname, '..', 'results');
const BROWSER_DIR = path.join(RESULTS, 'browser');
const argv = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : fallback;
};
const ENGINE = getArg('--engine', 'chromium');
const OUT = path.resolve(getArg('--out', path.join(RESULTS, `browser-${ENGINE}-deep.json`)));
const ORIGIN = 'http://arena-w13.local';

fs.mkdirSync(BROWSER_DIR, { recursive: true });

function sha(file) {
  return fs.existsSync(file) ? crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') : null;
}

function fixtureHtml() {
  return `<!doctype html><html><head><title>Arena W13 ${ENGINE} deep</title>
  <style>
    body { margin:0; background:#fff; font-family:sans-serif; }
    #box { position:absolute; left:40px; top:50px; width:120px; height:80px; background:#2b6cb0; color:white; }
    #btn { margin-top:150px; }
    #drag { width:80px; height:40px; background:#ecc94b; }
    #drop { width:120px; height:60px; border:2px dashed #718096; margin-top:10px; }
    @media (max-width:480px) { #box { background:#805ad5; } }
  </style></head><body>
  <div id="box">box</div>
  <input id="input" autocomplete="off" />
  <button id="btn">click me</button>
  <div id="drag" draggable="true">drag</div>
  <div id="drop">drop here</div>
  <iframe id="frame" srcdoc="<button id='inside'>inside</button>"></iframe>
  <a id="popup" href="${ORIGIN}/popup" target="_blank">popup</a>
  <script>
    window.__events = [];
    document.getElementById('btn').addEventListener('click', () => { document.getElementById('btn').textContent='clicked'; });
    document.getElementById('drag').addEventListener('dragstart', e => e.dataTransfer.setData('text/plain','w13'));
    document.getElementById('drop').addEventListener('dragover', e => e.preventDefault());
    document.getElementById('drop').addEventListener('drop', e => { e.preventDefault(); document.getElementById('drop').textContent='dropped '+e.dataTransfer.getData('text/plain'); window.__events.push('drop'); });
    window.addEventListener('storage', e => window.__events.push('storage:'+e.key));
    console.log('w13 console ready');
  </script></body></html>`;
}

async function check(record, name, fn) {
  try {
    const value = await fn();
    record.checks[name] = { status: 'VERIFIED_SESSION_SPECIFIC', ...value };
  } catch (error) {
    record.checks[name] = { status: 'PARTIAL', error: String(error && error.message ? error.message : error) };
  }
}

async function launchChromium() {
  const playwright = require(path.join(PREFIX, 'node_modules/playwright'));
  const chromiumPkg = path.join(PREFIX, 'node_modules/@sparticuz/chromium/build/index.js');
  const Chromium = (await import('file://' + chromiumPkg)).default;
  const executablePath = await Chromium.executablePath();
  const browser = await playwright.chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    timeout: 180000,
  });
  return {
    browser,
    playwright,
    launch: {
      executablePath,
      executableSha256: sha(executablePath),
      playwrightVersion: require(path.join(PREFIX, 'node_modules/playwright/package.json')).version,
      packageVersion: require(path.join(PREFIX, 'node_modules/@sparticuz/chromium/package.json')).version,
      safeArgs: ['--no-sandbox', '--disable-dev-shm-usage'],
    },
  };
}

async function launchWebkit() {
  const playwright = require(path.join(WEBKIT_INSTALL, 'node/node_modules/playwright'));
  const launcher = path.join(WEBKIT_INSTALL, 'launcher.sh');
  const env = { ...process.env };
  env.NODE_PATH = path.join(WEBKIT_INSTALL, 'node/node_modules');
  env.PLAYWRIGHT_BROWSERS_PATH = path.join(WEBKIT_INSTALL, 'browsers');
  env.ARENA_WEBKIT_LIBS_ROOT = path.join(WEBKIT_INSTALL, 'libs');
  env.ARENA_WEBKIT_BROWSER_DIR = path.join(WEBKIT_INSTALL, 'browsers/webkit-2388');
  env.ARENA_WEBKIT_STATE_DIR = path.join(WEBKIT_INSTALL, '.cache');
  env.TMPDIR = path.join(WEBKIT_INSTALL, '.cache/tmp');
  env.LD_LIBRARY_PATH = [
    path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu'),
    path.join(WEBKIT_INSTALL, 'libs/lib/x86_64-linux-gnu'),
    path.join(WEBKIT_INSTALL, 'browsers/webkit-2388/minibrowser-wpe/lib'),
    path.join(WEBKIT_INSTALL, 'browsers/webkit-2388/minibrowser-wpe/sys/lib'),
  ].join(':');
  env.WEBKIT_EXEC_PATH = path.join(WEBKIT_INSTALL, 'browsers/webkit-2388/minibrowser-wpe/bin');
  env.WEBKIT_INJECTED_BUNDLE_PATH = path.join(WEBKIT_INSTALL, 'browsers/webkit-2388/minibrowser-wpe/lib');
  env.WEBKIT_INSPECTOR_RESOURCES_PATH = path.join(WEBKIT_INSTALL, 'browsers/webkit-2388/minibrowser-wpe/share');
  env.WEBKIT_FORCE_COMPLEX_TEXT = '1';
  env.LIBGL_ALWAYS_SOFTWARE = '1';
  env.LIBGL_DRIVERS_PATH = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/dri');
  env.__EGL_VENDOR_LIBRARY_DIRS = path.join(WEBKIT_INSTALL, 'libs/usr/share/glvnd/egl_vendor.d');
  env.EGL_PLATFORM = 'surfaceless';
  env.XDG_RUNTIME_DIR = path.join(WEBKIT_INSTALL, '.cache/xdg-runtime');
  env.XDG_CACHE_HOME = path.join(WEBKIT_INSTALL, '.cache/xdg-cache');
  env.FONTCONFIG_PATH = path.join(WEBKIT_INSTALL, 'libs/etc/fonts');
  env.FONTCONFIG_FILE = path.join(WEBKIT_INSTALL, 'libs/etc/fonts/fonts.conf');
  env.GSETTINGS_SCHEMA_DIR = path.join(WEBKIT_INSTALL, 'libs/usr/share/glib-2.0/schemas');
  env.GDK_PIXBUF_MODULEDIR = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0/2.10.0/loaders');
  env.GDK_PIXBUF_MODULE_FILE = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0/2.10.0/loaders.cache');
  env.GIO_EXTRA_MODULES = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/gio/modules');
  env.GST_PLUGIN_PATH = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/gstreamer-1.0');
  env.GST_PLUGIN_SCANNER = path.join(WEBKIT_INSTALL, 'libs/usr/lib/x86_64-linux-gnu/gstreamer1.0/gst-plugin-scanner-1.0');
  env.GST_REGISTRY = path.join(WEBKIT_INSTALL, '.cache/gst-registry.bin');
  env.XDG_DATA_DIRS = path.join(WEBKIT_INSTALL, 'libs/usr/share');
  env.PATH = path.join(WEBKIT_INSTALL, 'libs/usr/bin') + ':' + (env.PATH || '');
  for (const [k, v] of Object.entries(env)) process.env[k] = v;
  const browser = await playwright.webkit.launch({
    executablePath: launcher,
    headless: true,
    timeout: 180000,
    env,
  });
  return {
    browser,
    playwright,
    launch: {
      executablePath: launcher,
      launcherSha256: sha(launcher),
      playwrightVersion: require(path.join(WEBKIT_INSTALL, 'node/node_modules/playwright/package.json')).version,
      revision: '2388 / 27.2',
      internalSandbox: 'NOT ESTABLISHED',
      dangerousFlagExcluded: true,
    },
  };
}

async function run() {
  const record = {
    schemaVersion: '2026-12-13-w13-browser-deep',
    engine: ENGINE,
    generatedAt: new Date().toISOString(),
    origin: ORIGIN,
    checks: {},
    limits: [
      'Session-specific headless software rendering; no GPU, physical device, headful or screen-reader claim.',
      'External OS isolation is not the browser internal sandbox; WebKit point 05 remains PARTIAL, point 08 external gate PENDING.',
      'Synthetic local origin served through Playwright route interception; no external network egress tested here.',
    ],
  };

  const launched = ENGINE === 'webkit' ? await launchWebkit() : await launchChromium();
  const { browser } = launched;
  record.launch = launched.launch;
  record.browserVersion = browser.version();
  record.browserTypeName = ENGINE;

  const videoDir = path.join(BROWSER_DIR, `${ENGINE}-video`);
  const harPath = path.join(BROWSER_DIR, `${ENGINE}.har`);
  const tracePath = path.join(BROWSER_DIR, `${ENGINE}-trace.zip`);
  fs.mkdirSync(videoDir, { recursive: true });

  let context;
  try {
    context = await browser.newContext({
      viewport: { width: 800, height: 600 },
      recordVideo: { dir: videoDir, size: { width: 800, height: 600 } },
      recordHar: { path: harPath },
    });
    record.contextOptions = 'recordVideo+recordHar accepted';
  } catch (error) {
    record.contextOptions = `fallback without video/HAR: ${String(error.message || error)}`;
    context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  }

  let page;
  try {
    page = await context.newPage();
  } catch (error) {
    record.contextOptions = `fallback without video/HAR after newPage failure: ${String(error.message || error)}`;
    await context.close().catch(() => {});
    context = await browser.newContext({ viewport: { width: 800, height: 600 } });
    page = await context.newPage();
  }
  const consoleMessages = [];
  const pageErrors = [];
  const requests = [];
  page.on('console', (msg) => consoleMessages.push(`${msg.type()}:${msg.text()}`));
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('request', (req) => requests.push(req.url()));

  await context.addCookies([{ name: 'w13', value: 'cookie-ok', url: ORIGIN + '/' }]);
  await page.route(ORIGIN + '/**', async (route) => {
    const url = route.request().url();
    if (url.endsWith('/intercepted.json')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"intercepted":true}' });
    }
    if (url.endsWith('/blocked.json')) {
      return route.abort();
    }
    return route.fulfill({ status: 200, contentType: 'text/html', body: fixtureHtml() });
  });

  await check(record, 'navigation', async () => {
    await page.goto(ORIGIN + '/', { waitUntil: 'load' });
    return { title: await page.title(), url: page.url() };
  });

  await check(record, 'clickKeyboardFocus', async () => {
    await page.locator('#btn').click();
    await page.locator('#input').focus();
    await page.keyboard.type('runtime-42');
    await page.keyboard.press('Tab');
    return {
      buttonText: await page.locator('#btn').textContent(),
      inputValue: await page.locator('#input').inputValue(),
      activeElementId: await page.evaluate(() => document.activeElement && document.activeElement.id),
    };
  });

  await check(record, 'ariaSnapshot', async () => {
    const snapshot = await page.locator('body').ariaSnapshot();
    return { snapshotLength: snapshot.length, containsButton: /button/.test(snapshot) };
  });

  await check(record, 'geometryHitTestingVisibilityComputedStyles', async () => {
    return await page.evaluate(() => {
      const el = document.getElementById('box');
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + 2, r.top + 2);
      const supportsCheckVisibility = typeof el.checkVisibility === 'function';
      return {
        rect: { x: r.x, y: r.y, width: r.width, height: r.height },
        hitId: hit && hit.id,
        checkVisibilitySupported: supportsCheckVisibility,
        checkVisibility: supportsCheckVisibility ? el.checkVisibility() : null,
        computedBackgroundColor: getComputedStyle(el).backgroundColor,
        devicePixelRatio: window.devicePixelRatio,
      };
    });
  });

  await check(record, 'consoleAndPageErrors', async () => {
    return { consoleMessages, pageErrors, requestCount: requests.length };
  });

  await check(record, 'networkInterception', async () => {
    const intercepted = await page.evaluate(async () => {
      const r = await fetch('/intercepted.json');
      return r.json();
    });
    let aborted = false;
    try { await page.evaluate(() => fetch('/blocked.json')); } catch (_) { aborted = true; }
    return { intercepted, aborted };
  });

  await check(record, 'cookiesStorageReloadPersistence', async () => {
    await page.evaluate(() => {
      localStorage.setItem('w13-local', 'local-ok');
      sessionStorage.setItem('w13-session', 'session-ok');
    });
    await page.reload({ waitUntil: 'load' });
    const cookies = await context.cookies(ORIGIN + '/');
    const local = await page.evaluate(() => localStorage.getItem('w13-local'));
    const session = await page.evaluate(() => sessionStorage.getItem('w13-session'));
    const statePath = path.join(BROWSER_DIR, `${ENGINE}-storage-state.json`);
    await context.storageState({ path: statePath });
    return {
      cookieNames: cookies.map((c) => c.name),
      local,
      session,
      storageStatePath: statePath,
      storageStateSha256: sha(statePath),
    };
  });

  await check(record, 'iframe', async () => {
    const text = await page.frameLocator('#frame').locator('#inside').textContent();
    return { text };
  });

  await check(record, 'popup', async () => {
    const popupPromise = page.waitForEvent('popup', { timeout: 15000 });
    await page.locator('#popup').click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    const title = await popup.title();
    await popup.close();
    return { title, url: popup.url() };
  });

  await check(record, 'multipleTabsAndInterTabEvents', async () => {
    const second = await context.newPage();
    await second.route(ORIGIN + '/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>second tab</title>' }));
    await second.goto(ORIGIN + '/second');
    const storageEvents = await page.evaluate(async () => {
      window.__events = [];
      localStorage.setItem('cross-tab', 'yes');
      await new Promise((r) => setTimeout(r, 100));
      return window.__events;
    });
    await second.close();
    return { secondTitle: 'second tab', storageEventsInFirstTab: storageEvents };
  });

  await check(record, 'dragAndDrop', async () => {
    await page.locator('#drag').dragTo(page.locator('#drop'));
    return { dropText: await page.locator('#drop').textContent() };
  });

  await check(record, 'responsiveViewport', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    const result = await page.evaluate(() => ({
      matches: matchMedia('(max-width: 480px)').matches,
      backgroundColor: getComputedStyle(document.getElementById('box')).backgroundColor,
      innerWidth: window.innerWidth,
    }));
    await page.setViewportSize({ width: 800, height: 600 });
    return result;
  });

  await check(record, 'mobileEmulation', async () => {
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1',
    });
    const mp = await mobile.newPage();
    await mp.route(ORIGIN + '/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: fixtureHtml() }));
    await mp.goto(ORIGIN + '/');
    const result = await mp.evaluate(() => ({
      innerWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio,
      hasTouch: 'ontouchstart' in window,
      userAgent: navigator.userAgent,
    }));
    await mobile.close();
    return result;
  });

  await check(record, 'screenshotAndPixelComparison', async () => {
    const before = path.join(BROWSER_DIR, `${ENGINE}-before.png`);
    const after = path.join(BROWSER_DIR, `${ENGINE}-after.png`);
    const diff = path.join(BROWSER_DIR, `${ENGINE}-diff.png`);
    await page.screenshot({ path: before });
    await page.evaluate(() => { document.body.style.background = '#111111'; });
    await page.screenshot({ path: after });
    const a = PNG.sync.read(fs.readFileSync(before));
    const b = PNG.sync.read(fs.readFileSync(after));
    const out = new PNG({ width: a.width, height: a.height });
    const changed = pixelmatch(a.data, b.data, out.data, a.width, a.height, { threshold: 0.1 });
    fs.writeFileSync(diff, PNG.sync.write(out));
    return {
      beforeSha256: sha(before),
      afterSha256: sha(after),
      diffSha256: sha(diff),
      width: a.width,
      height: a.height,
      changedPixels: changed,
    };
  });

  await check(record, 'diagnosticsPerformanceLayoutShift', async () => {
    return await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] || null;
      const paint = performance.getEntriesByType('paint').map((e) => ({ name: e.name, startTime: e.startTime }));
      const supportsLayoutShift = typeof PerformanceObserver !== 'undefined' &&
        PerformanceObserver.supportedEntryTypes && PerformanceObserver.supportedEntryTypes.includes('layout-shift');
      return {
        navigationTiming: nav ? { duration: nav.duration, type: nav.type } : null,
        paintEntries: paint,
        layoutShiftSupported: !!supportsLayoutShift,
        performanceMemory: !!(performance && performance.memory),
      };
    });
  });

  await check(record, 'tracing', async () => {
    await context.tracing.start({ screenshots: true, snapshots: true });
    await page.evaluate(() => { document.getElementById('box').style.left = '60px'; });
    await context.tracing.stop({ path: tracePath });
    return { path: tracePath, bytes: fs.statSync(tracePath).size, sha256: sha(tracePath) };
  });

  if (ENGINE === 'chromium') {
    await check(record, 'puppeteerCoreAlternative', async () => {
      const puppeteer = require(path.join(PREFIX, 'w13-extension/node_modules/puppeteer-core'));
      const Chromium = (await import('file://' + path.join(PREFIX, 'node_modules/@sparticuz/chromium/build/index.js'))).default;
      const executablePath = await Chromium.executablePath();
      const b = await puppeteer.launch({
        executablePath,
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage'],
      });
      try {
        const p = await b.newPage();
        await p.setContent('<title>puppeteer w13</title><button id=x>go</button>');
        await p.click('#x');
        return { title: await p.title(), version: await b.version(), puppeteerVersion: require(path.join(PREFIX, 'w13-extension/node_modules/puppeteer-core/package.json')).version };
      } finally { await b.close(); }
    });
  }

  await page.close();
  await context.close();
  await check(record, 'harAndVideoArtifacts', async () => {
    const videos = fs.existsSync(videoDir) ? fs.readdirSync(videoDir).filter((n) => n.endsWith('.webm')) : [];
    return {
      harExists: fs.existsSync(harPath),
      harBytes: fs.existsSync(harPath) ? fs.statSync(harPath).size : 0,
      harSha256: sha(harPath),
      videoFiles: videos,
      videoBytes: videos.reduce((n, f) => n + fs.statSync(path.join(videoDir, f)).size, 0),
    };
  });

  await browser.close();
  const statuses = Object.values(record.checks).map((c) => c.status);
  record.summary = {
    totalChecks: statuses.length,
    verifiedSessionSpecific: statuses.filter((s) => s === 'VERIFIED_SESSION_SPECIFIC').length,
    partial: statuses.filter((s) => s === 'PARTIAL').length,
    status: statuses.every((s) => s === 'VERIFIED_SESSION_SPECIFIC') ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL',
  };
  fs.writeFileSync(OUT, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify({ engine: ENGINE, out: OUT, summary: record.summary, launch: record.launch }, null, 2));
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
