#!/usr/bin/env node
/**
 * verify_astro_w13_and_pr2570.mjs
 * Reproducible headless Chromium 153 + contract check against gb-is-my-strength#2570 (ASTRO W13 + MapEngine 0.61.0).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const repoIdx = process.argv.indexOf('--repo');
const GB = repoIdx !== -1 ? process.argv[repoIdx + 1] : '/tmp/gb-product';

if (!fs.existsSync(path.join(GB, 'src/components/karty/avraam/AvraamMap.astro'))) {
  console.error(`Product checkout with ASTRO W13 not found at ${GB}`);
  process.exit(1);
}

const { chromium } = require(require.resolve('playwright', { paths: ['/tmp/arena-browser'] }));
const ChrMod = require(require.resolve('@sparticuz/chromium', { paths: ['/tmp/arena-browser'] }));
const Chromium = ChrMod.default || ChrMod;

const avraamAstro = fs.readFileSync(path.join(GB, 'src/components/karty/avraam/AvraamMap.astro'), 'utf8');
const fallbackAstro = fs.readFileSync(path.join(GB, 'src/components/karty/_shared/MapRuntimeFallback.astro'), 'utf8');
const astroBody = avraamAstro
  .replace(/^---[\s\S]*?---\s*/, '')
  .replace(/<MapRuntimeFallback[\s\S]*?\/>/, '')
  .replace(/\{w13PhotoCount\}/g, '38');
const fallbackStyle = fallbackAstro.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] || '';
const fallbackScript = fallbackAstro.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] || '';

const testHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Путь Авраама W13 — Verification Harness</title>
<style>
  :root{--gold:#e8c879;--txt:#e9e4d6;--panel:rgba(13,17,26,.86)}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:100%;height:100%;overflow:hidden;background:#070a10;color:var(--txt);font-family:"Segoe UI",system-ui,sans-serif}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  ${fallbackStyle}
</style>
<script id="map-coordinate-space" type="application/json" data-map-id="avraam">{"mapId":"avraam","family":"ane-core-study","status":"active","viewBox":"0 0 1900 1430","W0":1900,"H0":1430,"pad":{"x":0,"y":0},"zoom":{"minW":72,"maxW":2600},"kmPerUnit":null,"scaleStatus":"uncalibrated","maps":["avraam"]}</script>
</head>
<body>
<script>${fallbackScript}</script>
${astroBody}
</body>
</html>`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/karty/avraam/' || urlPath === '/karty/avraam/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(testHtml);
    return;
  }
  const rel = urlPath.replace(/^\/+/, '');
  const full = path.join(GB, 'public', rel);
  if (fs.existsSync(full) && !fs.statSync(full).isDirectory()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const exe = await Chromium.executablePath();
const browser = await chromium.launch({ executablePath: exe, headless: true, args: Chromium.args });

const consoleErrors = [];
const pageErrors = [];
const failedReq = [];

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1010 } });
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('requestfailed', (r) => failedReq.push(r.url()));

  await page.goto(`${baseUrl}/karty/avraam/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage[data-map-state="ready"]', { timeout: 15000 });
  await page.waitForTimeout(450);

  const desktop = await page.evaluate(() => {
    const stage = document.getElementById('stage');
    const svg = stage.querySelector('svg');
    const marks = svg ? svg.querySelectorAll('path,circle,rect,line,text,polygon,ellipse,use,image').length : 0;
    const labels = [...document.querySelectorAll('#stage svg text')]
      .filter((el) => {
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05;
      })
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { text: (el.textContent || '').trim(), x: r.x, y: r.y, w: r.width, h: r.height };
      })
      .filter((b) => b.text && b.w > 1 && b.h > 1);
    const overlaps = [];
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i], b = labels[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
          overlaps.push([a.text, b.text]);
        }
      }
    }
    return {
      edition: stage.dataset.atlasEdition,
      mapState: stage.dataset.mapState,
      marks,
      visibleTextCount: labels.length,
      labelOverlaps: overlaps,
      ruler: document.querySelector('#ruler output')?.textContent?.trim(),
      artworkOptions: [...document.querySelectorAll('#artwork option')].map((o) => o.textContent.trim()),
      selectedArt: document.querySelector('#artwork')?.value,
      hasReliefImage: Boolean(document.querySelector('#relief')?.getAttribute('href')),
    };
  });

  await page.click('#versions');
  await page.waitForTimeout(200);
  const compareVisible = await page.evaluate(() => !document.getElementById('compare')?.hidden);
  await page.click('#leave');

  await page.click('#museum');
  await page.waitForTimeout(250);
  const collection = await page.evaluate(() => ({
    open: document.getElementById('collection')?.open === true,
    cards: document.querySelectorAll('#collection article, #collection button, #collection figure').length,
    title: document.getElementById('galleryTitle')?.textContent?.trim(),
  }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);

  await page.click('#profile');
  await page.waitForTimeout(150);
  const crossOpen = await page.evaluate(() => document.getElementById('cross')?.open === true);
  await page.click('#cross [data-close]');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  const mobile = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    ruler: document.querySelector('#ruler output')?.textContent?.trim(),
    navHeight: Math.round(document.getElementById('atlasNav')?.getBoundingClientRect().height || 0),
    clippedChips: [...document.querySelectorAll('#atlasNav button, #atlasNav select, .story-pill, [data-story]')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > window.innerWidth + 1;
      })
      .map((el) => el.textContent.trim()),
  }));

  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(350);
  const landscape = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    stageH: Math.round(document.getElementById('stage')?.getBoundingClientRect().height || 0),
  }));

  await page.emulateMedia({ media: 'print' });
  const pdfBuf = await page.pdf({ format: 'A4', printBackground: true });
  const pdfText = pdfBuf.toString('latin1');
  const pdfPages = (pdfText.match(/\/Type\s*\/Page\b/g) || []).length;
  const pdfImages = (pdfText.match(/\/Subtype\s*\/Image\b/g) || []).length;

  // Non-browser product state checks (pr2570)
  const sheetEngine = require(path.join(GB, 'scripts/lib/sheet-engine.js'));
  const { resolveEffectiveRoute } = require(path.join(GB, 'scripts/lib/atlas-effective-route.js'));
  const { coordinateSpaces } = require(path.join(GB, 'scripts/lib/atlas-coordinate-spaces.js'));
  const pihAuth = JSON.parse(fs.readFileSync(path.join(GB, 'karty/ishod/pihahiroth-authority.json'), 'utf8'));
  const slugs = ['avraam', 'ishod', 'shvatim', 'nachalo', 'yeshua', 'pavel', 'early-church', 'maccabim', 'melachim', 'revelation', 'shoftim'];
  const sheetSummary = slugs.map((slug) => {
    const raw = JSON.parse(fs.readFileSync(path.join(GB, `karty/${slug}/route.json`), 'utf8'));
    const resolved = slug === 'ishod' ? resolveEffectiveRoute(slug, raw, pihAuth) : resolveEffectiveRoute(slug, raw);
    const space = coordinateSpaces.forMap(slug);
    const rendered = sheetEngine.renderSheet(resolved.route, { family: space.family, baseSvg: '<svg></svg>', slug, uncertainty: resolved.uncertainty });
    const stagePathCount = (raw.stages || []).reduce((acc, s) => acc + (Array.isArray(s.paths) ? s.paths.length : 0), 0);
    return {
      slug,
      metaStatus: raw.meta?.status ?? null,
      family: space.family,
      stagePathCount,
      svgBytes: rendered.svg.length,
      uncertaintyCorridors: (rendered.svg.match(/uncertainty-corridor/g) || []).length,
      breakAfter: resolved.uncertainty?.breakAfter || null,
    };
  });
  const nonAvraamRows = sheetSummary.filter((r) => r.slug !== 'avraam');
  const sheetSummaryDenominator = {
    totalMaps: sheetSummary.length,
    nonAvraamTotalMaps: nonAvraamRows.length,
    nonAvraamZeroStagePathMaps: nonAvraamRows.filter((r) => r.stagePathCount === 0).length,
    zeroStagePathMapsOverall: sheetSummary.filter((r) => r.stagePathCount === 0).length,
  };

  const shvatimRaw = JSON.parse(fs.readFileSync(path.join(GB, 'karty/shvatim/route.json'), 'utf8'));
  const naphtaliDrift = {
    regionName: (shvatimRaw.regions || []).find((r) => r.id === 'naphtali')?.name || null,
    placeName: (shvatimRaw.places || []).find((p) => p.id === 'naphtali')?.name || null,
  };

  const mapEngineSrc = fs.readFileSync(path.join(GB, 'karty/_engine/map-engine.js'), 'utf8');
  const mapEngineVersion = mapEngineSrc.match(/version:\s*['"]([^'"]+)['"]/)?.[1] || null;
  const avraamEdition = JSON.parse(fs.readFileSync(path.join(GB, 'docs/atlas/avraam-edition.json'), 'utf8'));
  const w13Integrity = JSON.parse(fs.readFileSync(path.join(GB, 'public/karty/avraam/atlas-w13/integrity.json'), 'utf8'));
  const w13Keys = Object.keys(w13Integrity).sort();
  const w13RouteFile = w13Keys.find((k) => /^route-[a-f0-9]+\.json$/.test(k));
  const w13EngineFile = w13Keys.find((k) => /^[a-f0-9]+-map-engine\.js$/.test(k));
  const w13BaseFile = w13Keys.find((k) => /^base-[a-f0-9]+\.svg$/.test(k));
  const w13CssFile = w13Keys.find((k) => /^atlas-[a-f0-9]+\.css$/.test(k));
  const w13Route = JSON.parse(fs.readFileSync(path.join(GB, 'public/karty/avraam/atlas-w13', w13RouteFile), 'utf8'));

  const sha256File = (rel) => {
    const abs = path.join(GB, rel);
    return fs.existsSync(abs) ? crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex') : null;
  };
  const assetDigests = {
    w13IntegrityJsonSha256: sha256File('public/karty/avraam/atlas-w13/integrity.json'),
    w13RouteJsonSha256: w13RouteFile ? sha256File(`public/karty/avraam/atlas-w13/${w13RouteFile}`) : null,
    w13MapEngineJsSha256: w13EngineFile ? sha256File(`public/karty/avraam/atlas-w13/${w13EngineFile}`) : null,
    w13BaseSvgSha256: w13BaseFile ? sha256File(`public/karty/avraam/atlas-w13/${w13BaseFile}`) : null,
    w13CssSha256: w13CssFile ? sha256File(`public/karty/avraam/atlas-w13/${w13CssFile}`) : null,
    commonsPhotoRegistrySha256: sha256File('data/atlas/commons-photo-registry.json'),
  };

  // Measure Commons pinned-registry coverage gap on selected W13 without asserting missing/unlicensed files
  const registryPath = path.join(GB, 'data/atlas/commons-photo-registry.json');
  const registry = fs.existsSync(registryPath) ? JSON.parse(fs.readFileSync(registryPath, 'utf8')) : { files: {} };
  const registryFiles = new Set(Object.keys(registry.files || {}).map((k) => decodeURIComponent(k).replace(/ /g, '_')));
  const w13Photos = (w13Route.places || []).flatMap((p) => (p.photos || []).map((ph) => ({ placeId: p.id, src: ph.src || '', credit: ph.credit || '' })));
  const w13CommonsNames = w13Photos
    .filter((ph) => /commons\.wikimedia\.org\/wiki\/Special:FilePath\//i.test(ph.src))
    .map((ph) => {
      const m = ph.src.match(/Special:FilePath\/([^?#]+)/i);
      return m ? decodeURIComponent(m[1]).replace(/ /g, '_') : null;
    })
    .filter(Boolean);
  const w13PinnedMatches = w13CommonsNames.filter((name) => registryFiles.has(name)).length;

  const { execSync } = await import('node:child_process');
  const checkedProductSha = execSync('git rev-parse HEAD', { cwd: GB, encoding: 'utf8' }).trim();
  const gitWorktreeClean = execSync('git status --porcelain', { cwd: GB, encoding: 'utf8' }).trim().length === 0;

  const out = {
    auditedAt: new Date().toISOString().slice(0, 10),
    verificationMode: 'local-source-harness',
    harnessTransformations: [
      'Stripped Astro frontmatter from AvraamMap.astro',
      'Removed <MapRuntimeFallback/> component markup',
      'Substituted {w13PhotoCount} placeholder with 38',
      'Injected inline HTML/CSS shell and hardcoded ane-core-study coordinate-space script',
      'Served public/ assets over loopback HTTP (127.0.0.1); not a production Astro build or live host probe',
    ],
    checkedProductSha,
    gitWorktreeClean,
    browserVersion: browser.version(),
    avraamEdition: {
      selected: avraamEdition.selected,
      ownerDecision: avraamEdition.ownerDecision,
      legacyCommit: avraamEdition.legacy?.commit,
      w13RouteFile,
      w13EngineFile,
      integrityEntryCount: w13Keys.length,
    },
    assetDigests,
    photoProvenanceBoundary: {
      w13TotalPhotos: w13Photos.length,
      w13CommonsPhotos: w13CommonsNames.length,
      w13ExternalPhotos: w13Photos.length - w13CommonsNames.length,
      pinnedRegistrySize: registryFiles.size,
      exactPinnedRegistryMatches: w13PinnedMatches,
      note: 'Coverage gap in legacy-enumerated data/atlas/commons-photo-registry.json; not an assertion of missing or unlicensed files.',
    },
    mapEngineVersion,
    w13LocalHarnessRuntime: { desktop, compareVisible, collection, crossOpen, mobile, landscape, pdf: { bytes: pdfBuf.length, pages: pdfPages, images: pdfImages } },
    sheetSummaryDenominator,
    sheetAndRouteSummary: sheetSummary,
    naphtaliDrift,
    errors: { consoleErrors, pageErrors, failedReq },
  };
  fs.writeFileSync(path.join(HERE, 'w13-and-pr2570-audit.json'), JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out, null, 2));
} finally {
  await browser.close();
  server.close();
}
