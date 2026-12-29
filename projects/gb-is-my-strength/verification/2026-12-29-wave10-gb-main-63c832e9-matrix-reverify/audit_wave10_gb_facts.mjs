#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/gb-current';
const outPath = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  'evidence/wave10-gb-facts.json',
);

const gitHead = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const gitSubject = execFileSync('git', ['-C', repoDir, 'log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();

const swText = fs.readFileSync(path.join(repoDir, 'sw.js'), 'utf8');
const avText = fs.readFileSync(path.join(repoDir, 'src/lib/asset-version.js'), 'utf8');
const baseline = JSON.parse(fs.readFileSync(path.join(repoDir, 'migration/sw-cache-version-baseline.json'), 'utf8'));
const offlineMatrix = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/offline-route-matrix.json'), 'utf8'));
const swVersion = swText.match(/CACHE_VERSION = '([^']+)'/)?.[1] ?? null;

const avPairs = Object.fromEntries([...avText.matchAll(/'([^']+)': '([0-9a-f]+)'/g)].map((m) => [m[1], m[2]]));
const swPairs = Object.fromEntries([...swText.matchAll(/'\/([^'?]+)\?v=([0-9a-f]+)'/g)].map((m) => [m[1], m[2]]));
const swMismatches = Object.entries(swPairs).filter(([k, v]) => avPairs[k] !== v);

const releasePipelineOut = execFileSync('node', ['--test', 'scripts/release-pipeline-contract-test.mjs'], {
  cwd: repoDir,
  encoding: 'utf8',
});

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

const floatingCss = fs.readFileSync(path.join(repoDir, 'css/floating-cluster.css'), 'utf8');
const siteCss = fs.readFileSync(path.join(repoDir, 'css/site.css'), 'utf8');

function walk(dir, exts) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((ext) => e.name.endsWith(ext))) out.push(full);
  }
  return out;
}
const srcFiles = walk(path.join(repoDir, 'src'), ['.astro', '.mdx']);
let summaryHeadFiles = 0;
const summaryCardMissingHead = [];
for (const f of srcFiles) {
  const t = fs.readFileSync(f, 'utf8');
  if (t.includes('summary-card__head')) summaryHeadFiles += 1;
  else if (t.includes('class="summary-card"')) summaryCardMissingHead.push(path.relative(repoDir, f));
}

const payload = {
  generatedAt: new Date().toISOString(),
  gbMain: { head: gitHead, subject: gitSubject },
  promotionAndSw: {
    swVersion,
    baselineExpected: baseline.currentExpectedCacheVersion,
    offlineMatrixCacheVersion: offlineMatrix.cacheVersion,
    versionsMatch: swVersion === baseline.currentExpectedCacheVersion && swVersion === offlineMatrix.cacheVersion,
    swPairsChecked: Object.keys(swPairs).length,
    swPairMismatchesWithAssetVersion: swMismatches.length,
    releasePipelineContractTestPassed: releasePipelineOut.includes('# fail 0') && releasePipelineOut.includes('# pass 1'),
  },
  gillSettingsTouchFix: {
    fontStepMin44x44: floatingCss.includes('[data-gill-v16] .font-step {\n    min-width: 44px;\n    min-height: 44px;'),
    settingsHandleFlex28: floatingCss.includes('[data-gill-v16] .gill-settings-overlay .toc-sheet__handle {') && floatingCss.includes('--gill-sheet-handle-height: 28px;') && floatingCss.includes('flex: 0 0 28px;'),
    fontTrack48px: floatingCss.includes('gap: 8px; height: 48px; padding: 0 14px;'),
    selectionShareCoarse44x44: siteCss.includes('@media (pointer:coarse){#selection-share-popup .ss-btn{width:44px;height:44px}}'),
  },
  summaryMicroheading: {
    siteCssSummaryHeadingToken12px: siteCss.includes('--summary-heading-font-size:12px'),
    srcFilesWithSummaryCardHead: summaryHeadFiles,
    srcFilesWithLiteralSummaryCardMissingHeadCount: summaryCardMissingHead.length,
    srcFilesWithLiteralSummaryCardMissingHead: summaryCardMissingHead,
  },
  cssCascadeGovernance: cssGovernance,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(payload, null, 2));
