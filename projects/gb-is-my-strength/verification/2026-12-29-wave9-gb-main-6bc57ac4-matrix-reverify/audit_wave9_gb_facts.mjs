#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/gb-current';
const outPath = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  'evidence/wave9-gb-facts.json',
);

const gitHead = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const gitSubject = execFileSync('git', ['-C', repoDir, 'log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();

function walkFiles(dir, exts) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full, exts));
    else if (!exts || exts.some((e) => entry.name.endsWith(e))) results.push(full);
  }
  return results;
}

// 1. SYS-HEAD-ASSET-PROJECTION-PROLIFERATION
const srcDir = path.join(repoDir, 'src');
const astroFiles = walkFiles(srcDir, ['.astro']);
let vParamHits = 0;
let prodUrlFilesInAstro = 0;
let prodUrlHitsInAstro = 0;
for (const f of astroFiles) {
  const t = fs.readFileSync(f, 'utf8');
  const m1 = t.match(/\?v=[0-9a-zA-Z_-]+/g);
  const m2 = t.match(/https?:\/\/[^"'\s>]*blagayavest[^"'\s>]*/g);
  if (m1) vParamHits += m1.length;
  if (m2) {
    prodUrlFilesInAstro += 1;
    prodUrlHitsInAstro += m2.length;
  }
}

const headFiles = walkFiles(srcDir, ['.astro', '.ts', '.js', '.tsx']).filter(
  (f) => f.includes('PageHead') || f.includes('Chrome') || f.includes(`${path.sep}layouts${path.sep}`),
);
let gospodFiles = 0;
let gospodHits = 0;
let feedXmlHits = 0;
let manifestJsonHits = 0;
for (const f of headFiles) {
  const t = fs.readFileSync(f, 'utf8');
  const m = t.match(/https:\/\/gospod-bog\.ru\/[^"'\s<>]+/g);
  if (m) {
    gospodFiles += 1;
    gospodHits += m.length;
    for (const u of m) {
      if (u.endsWith('/feed.xml')) feedXmlHits += 1;
      if (u.endsWith('/manifest.json')) manifestJsonHits += 1;
    }
  }
}

// 2. SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING
const cssOut = execFileSync('node', ['scripts/css-layer-validator.js', 'css/site.css', '--ceiling=200'], {
  cwd: repoDir,
  encoding: 'utf8',
});
const cssSections = cssOut.split('═══ CSS @layer Validator: ').slice(1);
const cssGovernance = cssSections.map((sec) => {
  const file = sec.split(' ═══')[0].trim();
  const pct = sec.match(/Only ([0-9.]+)% of CSS is in @layer blocks/)?.[1] ?? null;
  const imp = sec.match(/!important count: (\d+)/)?.[1] ?? null;
  const ceil = sec.match(/!important ceiling (\d+): OK/)?.[1] ?? null;
  const floor = sec.match(/Layered ratchet floor ([0-9.]+)%: OK/)?.[1] ?? null;
  return {
    file,
    layeredPct: pct ? Number(pct) : null,
    ratchetFloorPct: floor ? Number(floor) : null,
    importantCount: imp ? Number(imp) : null,
    importantCeiling: ceil ? Number(ceil) : null,
    passed: sec.includes('VALIDATION PASSED'),
  };
});

// 3. GBS-CHROME-LABEL-IN-NAME-MISMATCH
const konfNav = fs.readFileSync(
  path.join(repoDir, '_build-tools/konfessii-baptizm/reconciled-app/src/components/Navigation.tsx'),
  'utf8',
);
const konfBuilt = fs.readFileSync(path.join(repoDir, 'konfessii/russkij-baptizm/_app/index.html'), 'utf8');
const siteJs = fs.readFileSync(path.join(repoDir, 'js/site.js'), 'utf8');
const chromeContract = fs.readFileSync(path.join(repoDir, 'scripts/chrome-label-focus-traversal-contract.mjs'), 'utf8');
const surfaceIds = [...chromeContract.matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]);
const excludedFamiliesMatch = chromeContract.match(/const EXCLUDED_FAMILIES = (\[[^\]]+\])/);

// 4. GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS
const nagChromes = walkFiles(path.join(repoDir, 'src/components/nagornaya'), ['PageChrome.astro']);
const nagMenu44Count = nagChromes.filter((f) => fs.readFileSync(f, 'utf8').includes('id="menuBtn"') && fs.readFileSync(f, 'utf8').includes('w-11 h-11')).length;
const nagBarDivCount = nagChromes.filter((f) => fs.readFileSync(f, 'utf8').includes('class="bar h-0.5 bg-white')).length;

// 5. GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM
const floatingCss = fs.readFileSync(path.join(repoDir, 'css/floating-cluster.css'), 'utf8');

const payload = {
  generatedAt: new Date().toISOString(),
  gbMain: { head: gitHead, subject: gitSubject },
  headAssetProjection: {
    astroFilesTotal: astroFiles.length,
    hardcodedVParamHitsInAstro: vParamHits,
    blagayavestProdUrlFilesInAstro: prodUrlFilesInAstro,
    blagayavestProdUrlHitsInAstro: prodUrlHitsInAstro,
    headChromeLayoutFilesWithGospodBogRu: gospodFiles,
    gospodBogRuHitsInHeadChromeLayout: gospodHits,
    feedXmlHitsInHeadChromeLayout: feedXmlHits,
    manifestJsonHitsInHeadChromeLayout: manifestJsonHits,
  },
  cssCascadeGovernance: cssGovernance,
  chromeLabelInName: {
    konfessiiBrandHasVisibleTextNoOverrideAriaLabel:
      konfNav.includes('Русский баптизм') && konfNav.includes('— на главную') && !konfNav.includes('aria-label="Перейти на главную"'),
    konfessiiBuiltHtmlMatchesNewBrand: konfBuilt.includes('— на главную') && !konfBuilt.includes('Перейти на главную'),
    legacySiteJsTtsSpeedStillMissingRateInAriaLabel: siteJs.includes('class="gbx-tts-speed" type="button" aria-label="Скорость">\'' + '+rate'),
    chromeFocusTraversalContractSurfacesCount: surfaceIds.length,
    chromeFocusTraversalExcludedFamilies: excludedFamiliesMatch ? excludedFamiliesMatch[1] : null,
  },
  nagornayaMenuBtn: {
    pageChromesTotal: nagChromes.length,
    menuBtn44x44Count: nagMenu44Count,
    menuBtnStillUsesCssBarDivsCount: nagBarDivCount,
  },
  gillSettingsTouchTargets: {
    fontStepSm13pxPresent: floatingCss.includes('.font-step--sm { font-size: 13px'),
    fontStepLg21pxPresent: floatingCss.includes('.font-step--lg { font-size: 21px'),
    tocSheetHandleHasNo28pxMinBox: !floatingCss.includes('.gill-settings-overlay .toc-sheet__handle { flex: 0 0 28px'),
  },
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(payload, null, 2));
