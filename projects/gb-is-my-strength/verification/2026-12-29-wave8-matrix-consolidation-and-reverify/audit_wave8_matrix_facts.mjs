#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const gbRepo = process.argv[2] || '/tmp/gb-current';
const auditRepo = process.cwd();
const outPath = path.join(
  auditRepo,
  'projects/gb-is-my-strength/verification/2026-12-29-wave8-matrix-consolidation-and-reverify/evidence/wave8-matrix-facts.json',
);

const gbHead = execFileSync('git', ['-C', gbRepo, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const gbSubject = execFileSync('git', ['-C', gbRepo, 'log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();

// 1. Atlas gate status across all 11 maps on exact main@07709720
const slugs = fs
  .readdirSync(path.join(gbRepo, 'karty'))
  .filter((d) => !d.startsWith('_') && fs.existsSync(path.join(gbRepo, 'karty', d, 'route.json')))
  .sort();

const atlasGateSummary = [];
let totalMarkerCollisions = 0;
let totalDotOverlaps = 0;
for (const slug of slugs) {
  let ok = true;
  let output = '';
  try {
    output = execFileSync('node', ['scripts/atlas-gate.js', slug], { cwd: gbRepo, encoding: 'utf8' });
  } catch (err) {
    ok = false;
    output = `${err.stdout || ''}\n${err.stderr || ''}`;
  }
  const g2Line = (output.split('\n').find((l) => l.includes('G2 ')) || '').trim();
  const mm = g2Line.match(/marker↔marker=(\d+)/);
  if (mm) totalMarkerCollisions += Number(mm[1]);
  const dotMatches = [...output.matchAll(/dot-overlap/g)];
  totalDotOverlaps += dotMatches.length;
  atlasGateSummary.push({ slug, ok, g2Line });
}

// 2. map-copy-integrity check on all 11 route.json files
const { checkRouteFiles, scanRouteValue } = require(path.join(gbRepo, 'scripts/lib/map-copy-integrity.js'));
const routeFiles = slugs.map((s) => `karty/${s}/route.json`);
const copyCheck = checkRouteFiles(routeFiles, { root: gbRepo });
const avraamRoute = JSON.parse(fs.readFileSync(path.join(gbRepo, 'karty/avraam/route.json'), 'utf8'));
const avraamByRule = {};
for (const f of scanRouteValue(avraamRoute)) {
  avraamByRule[f.rule] = (avraamByRule[f.rule] || 0) + 1;
}

// 3. Journal / Diotrophes paige-patterson locator state
const fwPath = path.join(gbRepo, 'src/components/article-pilots/diotrophes/FaithfulWitnessSupplement.astro');
const fwText = fs.readFileSync(fwPath, 'utf8');
const paigeHasSourcesLink =
  fwText.includes("pathway.id === 'paige-patterson'") &&
  fwText.includes('<a href="#sources">Три документа SWBTS о решениях попечителей находятся в основной библиографии выше</a>') &&
  fwText.includes('https://swbts.edu/news/statement-by-kevin-ueckert-chairman-of-the-board-of-trustees/');

// 4. Prompt / editorial scaffold leak census on src/
function walkFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p));
    else out.push(p);
  }
  return out;
}

const srcFiles = walkFiles(path.join(gbRepo, 'src')).filter((f) => /\.(astro|mdx|md|ts|js)$/.test(f));
const leakRe = /Level A|поисковым прогоном|без сверки локатора|doctrinal authority|REFINED_V6/;
const leakFiles = srcFiles.filter((f) => leakRe.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(gbRepo, f));
const doctrinalAuthorityFiles = srcFiles
  .filter((f) => fs.readFileSync(f, 'utf8').includes('doctrinal authority'))
  .map((f) => path.relative(gbRepo, f));

// 5. HermenevtikaBody.astro footnote marker audit
const hermBody = fs.readFileSync(
  path.join(gbRepo, 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'),
  'utf8',
);
const bareIbidIds = [];
const bareSurnameOnlyIds = [];
const bareIdsToInspect = new Set([72, 75, 76, 78, 82, 105, 106]);
const markerNums = [];
for (const m of hermBody.matchAll(/<span\b[^>]*class="[^"]*\bfn-marker\b[^"]*"[^>]*>(\d+)<span class="tooltip">([\s\S]*?)<\/span><\/span>/g)) {
  const num = Number(m[1]);
  markerNums.push(num);
  const tip = m[2].replace(/<[^>]+>/g, '').trim();
  if (/^\s*(?:Ibid|Idem)\.?[,\s]*$/i.test(tip) || !tip) {
    bareIbidIds.push(num);
  }
  if (bareIdsToInspect.has(num) && /^[A-ZА-ЯЁ][A-Za-zА-Яа-яЁё’'-]+(?:;\s*[A-ZА-ЯЁ][A-Za-zА-Яа-яЁё’'-]+)*\./.test(tip)) {
    bareSurnameOnlyIds.push(num);
  }
}

// 6. Check Gill settings touch targets & Avraam ResizeObserver on main@07709720
const floatingCss = fs.readFileSync(path.join(gbRepo, 'css/floating-cluster.css'), 'utf8');
const gillSettingsStill13px =
  floatingCss.includes('.font-step--sm { font-size: 13px;') &&
  floatingCss.includes('.font-step--lg { font-size: 21px; }');
const mapEngineJs = fs.readFileSync(path.join(gbRepo, 'karty/_engine/map-engine.js'), 'utf8');
const avraamResizeCancelPresent = mapEngineJs.includes('cancelAnimationFrame(rafId)');

// 7. Check atlas-gate CI wiring across .github/workflows
const wfDir = path.join(gbRepo, '.github/workflows');
const wfFiles = fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f));
const atlasGateSyntaxCheckOnly = wfFiles.filter((f) =>
  fs.readFileSync(path.join(wfDir, f), 'utf8').includes('node --check scripts/atlas-gate.js'),
);
const atlasGateLiveMapExecInCi = wfFiles.filter((f) =>
  /node\s+scripts\/atlas-gate\.js\s+\S+/.test(fs.readFileSync(path.join(wfDir, f), 'utf8')),
);

const report = {
  generatedAt: new Date().toISOString(),
  gbMain: { head: gbHead, subject: gbSubject },
  atlasGate: {
    totalMaps: atlasGateSummary.length,
    passCount: atlasGateSummary.filter((r) => r.ok).length,
    failCount: atlasGateSummary.filter((r) => !r.ok).length,
    totalMarkerCollisions,
    totalDotOverlapsInG2Output: totalDotOverlaps,
    results: atlasGateSummary,
    syntaxCheckOnlyInWorkflows: atlasGateSyntaxCheckOnly,
    liveMapExecInWorkflows: atlasGateLiveMapExecInCi,
  },
  mapCopyIntegrity: {
    ok: copyCheck.ok,
    filesChecked: copyCheck.files,
    totalFindings: copyCheck.totalFindings,
    avraamLegacyDebtBreakdown: avraamByRule,
  },
  journalDiotrophes: {
    paigePattersonHasSourcesLink: paigeHasSourcesLink,
  },
  publicationScaffoldLeaks: {
    srcFilesWithInternalMarkersCount: leakFiles.length,
    doctrinalAuthorityFiles,
    sampleFiles: leakFiles.slice(0, 10),
  },
  hermenevtika: {
    numberedMarkersCount: markerNums.length,
    maxMarker: markerNums.length ? Math.max(...markerNums) : 0,
    bareIbidIds,
    bareSurnameOnlyIds,
  },
  preservedMainDefectsSpotCheck: {
    gillSettingsFontStep13pxWithoutMinBox: gillSettingsStill13px,
    mapEngineResizeCancelsRaf: avraamResizeCancelPresent,
  },
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(report, null, 2));
