#!/usr/bin/env node
/* W13 browser graphics / WebGL / WebGPU / Canvas / SVG / three.js smoke. */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');

const PREFIX = process.env.PREFIX || '/tmp/arena-w13-runtime';
const WEBKIT_INSTALL = process.env.WEBKIT_INSTALL || '/home/user/arena-w13-webkit';
const RESULTS = path.resolve(__dirname, '..', 'results');
const GRAPHICS = path.join(RESULTS, 'graphics');
const argv = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : fallback;
};
const ENGINE = getArg('--engine', 'chromium');
const OUT = path.resolve(getArg('--out', path.join(RESULTS, `media-graphics-${ENGINE}.json`)));
const ORIGIN = 'http://arena-w13-graphics.local';
fs.mkdirSync(GRAPHICS, { recursive: true });

function sha(file) {
  return fs.existsSync(file) ? crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') : null;
}

async function launchChromium() {
  const playwright = require(path.join(PREFIX, 'node_modules/playwright'));
  const Chromium = (await import('file://' + path.join(PREFIX, 'node_modules/@sparticuz/chromium/build/index.js'))).default;
  const executablePath = await Chromium.executablePath();
  const browser = await playwright.chromium.launch({
    executablePath, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader'],
    timeout: 180000,
  });
  return { browser, playwright, launch: { engine: 'chromium', version: browser.version(), executablePath } };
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
  const browser = await playwright.webkit.launch({ executablePath: launcher, headless: true, timeout: 180000, env });
  return { browser, playwright, launch: { engine: 'webkit', version: browser.version(), executablePath: launcher } };
}

async function check(record, name, fn) {
  try {
    const value = await fn();
    const status = name === 'webgpuApi' && value.apiPresent === false ? 'PARTIAL' : 'VERIFIED_SESSION_SPECIFIC';
    record.checks[name] = { status, ...value };
    if (status === 'PARTIAL') record.checks[name].note = 'WebGPU API not exposed in this headless engine build; capability itself is NOT_TESTED, not BLOCKED.';
  } catch (error) {
    record.checks[name] = { status: 'PARTIAL', error: String(error && error.message ? error.message : error) };
  }
}

async function run() {
  const record = {
    schemaVersion: '2026-12-13-w13-media-graphics-browser',
    engine: ENGINE,
    generatedAt: new Date().toISOString(),
    checks: {},
    limits: [
      'Software headless rendering only; WebGL/SwiftShader/Mesa is not GPU acceleration.',
      'navigator.gpu / WebGPU adapter presence is an API observation, not a physical GPU or device guarantee.',
      'WebKit WebGL renderer string "Apple GPU" is a software Mesa surfaceless identification in this sandbox, not a physical Apple GPU.',
      'No camera/microphone capture, real-device playback, headful display, Vulkan or CUDA claim.',
    ],
  };
  const launched = ENGINE === 'webkit' ? await launchWebkit() : await launchChromium();
  record.launch = launched.launch;
  const browser = launched.browser;
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const page = await context.newPage();
  const threeBuild = path.join(PREFIX, 'w13-extension/node_modules/three/build');

  await page.route(ORIGIN + '/**', async (route) => {
    const url = route.request().url();
    if (url.endsWith('/three.module.js')) {
      return route.fulfill({ status: 200, contentType: 'text/javascript', path: path.join(threeBuild, 'three.module.js') });
    }
    if (url.endsWith('/three.core.js')) {
      return route.fulfill({ status: 200, contentType: 'text/javascript', path: path.join(threeBuild, 'three.core.js') });
    }
    return route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><title>W13 graphics</title><body style="margin:0"><canvas id="c" width="400" height="300"></canvas><svg id="s" width="200" height="100"><rect id="r" x="10" y="10" width="80" height="40" fill="#38a169"/></svg><div id="three"></div></body>',
    });
  });
  await page.goto(ORIGIN + '/');

  await check(record, 'canvas2d', async () => {
    return await page.evaluate(() => {
      const c = document.getElementById('c');
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#e53e3e';
      ctx.fillRect(10, 10, 80, 60);
      const px = ctx.getImageData(20, 20, 1, 1).data;
      return { pixel: Array.from(px), width: c.width, height: c.height };
    });
  });

  await check(record, 'svg', async () => {
    return await page.evaluate(() => {
      const r = document.getElementById('r');
      const b = r.getBBox();
      return { bbox: { x: b.x, y: b.y, width: b.width, height: b.height }, fill: r.getAttribute('fill') };
    });
  });

  await check(record, 'webgl', async () => {
    return await page.evaluate(() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return { available: false };
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
      return { available: true, renderer, vendor, version: gl.getParameter(gl.VERSION), webgl2: !!c.getContext('webgl2') };
    });
  });

  await check(record, 'webgpuApi', async () => {
    return await page.evaluate(async () => {
      const present = !!navigator.gpu;
      let adapter = null;
      if (present) {
        try { adapter = await navigator.gpu.requestAdapter(); } catch (e) { adapter = null; }
      }
      return {
        apiPresent: present,
        adapterObjectPresent: !!adapter,
        adapterInfo: adapter && adapter.info ? { vendor: adapter.info.vendor, architecture: adapter.info.architecture } : null,
        note: 'API/adapter presence is not a physical GPU claim',
      };
    });
  });

  await check(record, 'threeJsWebglRendering', async () => {
    const result = await page.evaluate(async () => {
      const THREE = await import('/three.module.js');
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x101820);
      const camera = new THREE.PerspectiveCamera(70, 400 / 300, 0.1, 100);
      camera.position.z = 3;
      const geometry = new THREE.BoxGeometry(1.4, 1.4, 1.4);
      const material = new THREE.MeshNormalMaterial();
      const cube = new THREE.Mesh(geometry, material);
      scene.add(cube);
      const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
      renderer.setSize(400, 300);
      document.getElementById('three').appendChild(renderer.domElement);
      cube.rotation.x = 0.5; cube.rotation.y = 0.8;
      renderer.render(scene, camera);
      const gl = renderer.getContext();
      const pixels = new Uint8Array(4);
      gl.readPixels(200, 150, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return {
        revision: THREE.REVISION,
        rendererType: renderer.constructor.name,
        centerPixel: Array.from(pixels),
        drawingBufferWidth: gl.drawingBufferWidth,
        drawingBufferHeight: gl.drawingBufferHeight,
      };
    });
    const shot = path.join(GRAPHICS, `${ENGINE}-three.png`);
    await page.screenshot({ path: shot });
    const stats = await sharp(shot).stats();
    return { ...result, screenshot: shot, screenshotSha256: sha(shot), sharpChannels: stats.channels.length };
  });

  await context.close();
  await browser.close();
  const statuses = Object.values(record.checks).map((c) => c.status);
  record.summary = {
    total: statuses.length,
    verifiedSessionSpecific: statuses.filter((s) => s === 'VERIFIED_SESSION_SPECIFIC').length,
    partial: statuses.filter((s) => s === 'PARTIAL').length,
    status: statuses.every((s) => s === 'VERIFIED_SESSION_SPECIFIC') ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL',
  };
  fs.writeFileSync(OUT, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify({ engine: ENGINE, summary: record.summary, out: OUT }, null, 2));
}

run().catch((e) => { console.error(e); process.exit(1); });
