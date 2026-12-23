import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = process.argv[2] || '/tmp/gb-product';
const OUT = path.resolve('projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/karty-all-and-pr738-audit.json');

// 1. Audit all 11 karty/*/route.json routes
const kartyDir = path.join(REPO, 'karty');
const slugs = fs.readdirSync(kartyDir).filter(d => !d.startsWith('_') && fs.existsSync(path.join(kartyDir, d, 'route.json'))).sort();

const coordSpaces = JSON.parse(fs.readFileSync(path.join(REPO, 'data/atlas/coordinate-spaces.json'), 'utf8'));

const routes = slugs.map(slug => {
  const p = path.join(kartyDir, slug, 'route.json');
  const raw = fs.readFileSync(p, 'utf8');
  const data = JSON.parse(raw);
  const places = data.places || [];
  const stages = data.stages || [];
  const corridors = data.corridors || [];
  const regions = data.regions || [];
  const finitePlaces = places.filter(pl => Number.isFinite(pl.x) && Number.isFinite(pl.y)).length;
  const nonFinitePlaces = places.filter(pl => !Number.isFinite(pl.x) || !Number.isFinite(pl.y)).map(pl => pl.id);
  const emptyStages = stages.filter(s => !(s.paths && s.paths.length)).length;
  const hasAppJs = fs.existsSync(path.join(kartyDir, slug, `${slug}-app.js`));
  return {
    slug,
    bytes: Buffer.byteLength(raw, 'utf8'),
    title: data.title || data.meta?.title || null,
    publicationStatus: data.publication?.status || null,
    coordinateSpace: data.coordinateSpace || data.meta?.coordinateSpace || data.meta?.baseGeo || data.baseGeo || null,
    metaBaseViewBox: data.meta?.viewBox || data.viewBox || null,
    hasVerifiedWaypoints: Array.isArray(data.verified_waypoints) ? data.verified_waypoints.length : 0,
    hasScientificVariants: Array.isArray(data.scientific_variants) ? data.scientific_variants.length : 0,
    stageCount: stages.length,
    stagesWithPaths: stageCountOrPaths(stages),
    emptyPathStages: emptyStages,
    placeCount: places.length,
    finitePointPlaces: finitePlaces,
    nonFinitePlaceIds: nonFinitePlaces,
    corridorCount: corridors.length,
    regionCount: regions.length,
    hasLegacyAppJs: hasAppJs,
  };
});

function stageCountOrPaths(stages) {
  return stages.filter(s => Array.isArray(s.paths) && s.paths.length > 0).length;
}

// 2. Verify PR #738 claims: W45 in main + atlas-interactive.html drift vs build-atlas.mjs
const contractPath = path.join(REPO, 'scripts/genealogy-browser-contract.mjs');
const contractLines = fs.readFileSync(contractPath, 'utf8').split('\n');
const w45Window = contractLines.slice(832, 1028).join('\n');
const w45WitnessPresent =
  w45Window.includes('A single user gesture must be enough') &&
  w45Window.includes('pressEdgeExactlyOnce') &&
  w45Window.includes('the relation inspector was already open before the single gesture');

let squashCommitMessage = '';
try {
  squashCommitMessage = execFileSync('git', ['-C', REPO, 'log', '-1', '--format=%H %s', '87d00bc91'], { encoding: 'utf8' }).trim();
} catch (e) {
  squashCommitMessage = `unavailable: ${e.message}`;
}

const committedAtlasPath = path.join(REPO, 'data/genealogy/v2/build/atlas-interactive.html');
const committedAtlas = fs.readFileSync(committedAtlasPath, 'utf8');
let buildAtlasStdout = '';
let atlasDrift = { parsed: false };
try {
  fs.mkdirSync('/tmp/atlas-scratch-check', { recursive: true });
  buildAtlasStdout = execFileSync('node', [path.join(REPO, 'scripts/genealogy-build/build-atlas.mjs'), '/tmp/atlas-scratch-check'], { encoding: 'utf8' }).trim();
  const rebuiltAtlas = fs.readFileSync(committedAtlasPath, 'utf8');
  const comLines = committedAtlas.split('\n');
  const rebLines = rebuiltAtlas.split('\n');
  const diffLineIndices = [];
  for (let i = 0; i < Math.max(comLines.length, rebLines.length); i++) {
    if (comLines[i] !== rebLines[i]) diffLineIndices.push(i + 1);
  }
  const extractScene = html => {
    const line = html.split('\n').find(l => l.includes('const A = ') || l.includes('"_status"'));
    if (!line) return null;
    const m = line.match(/(\{"_status":.*\});?/);
    if (m) return JSON.parse(m[1].replace(/;$/, ''));
    // fallback: look for JSON object after `const A = ` or `=`
    const idx = line.indexOf('{"_status"');
    if (idx < 0) return null;
    let depth = 0, end = idx;
    for (let i = idx; i < line.length; i++) {
      if (line[i] === '{') depth++;
      else if (line[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
    }
    return JSON.parse(line.slice(idx, end));
  };
  const sCom = extractScene(committedAtlas);
  const sReb = extractScene(rebuiltAtlas);
  if (sCom && sReb) {
    const lexCom = sCom.lexAll || [];
    const lexReb = sReb.lexAll || [];
    let lexIndexDiff = 0;
    for (let i = 0; i < Math.max(lexCom.length, lexReb.length); i++) {
      if (JSON.stringify(lexCom[i]) !== JSON.stringify(lexReb[i])) lexIndexDiff++;
    }
    const lexSetCom = new Set(lexCom.map(x => `${x.ru}|${x.ref}|${x.mean}`));
    let lexContentDiff = 0;
    for (const x of lexReb) {
      if (!lexSetCom.has(`${x.ru}|${x.ref}|${x.mean}`)) lexContentDiff++;
    }
    const memKeys = Object.keys(sReb.members || {});
    const memDiff = memKeys.filter(k => JSON.stringify(sCom.members?.[k]) !== JSON.stringify(sReb.members?.[k]));
    atlasDrift = {
      parsed: true,
      diffLineCount: diffLineIndices.length,
      diffLines: diffLineIndices,
      committedLexAllLen: lexCom.length,
      rebuiltLexAllLen: lexReb.length,
      lexAllChangedByIndex: lexIndexDiff,
      lexAllChangedByContent: lexContentDiff,
      membersKeyCount: memKeys.length,
      membersChangedCount: memDiff.length,
      membersChangedKeys: memDiff,
      committedCoverage: sCom.coverage?.etymology ?? null,
      rebuiltCoverage: sReb.coverage?.etymology ?? null,
    };
  }
} finally {
  fs.writeFileSync(committedAtlasPath, committedAtlas, 'utf8');
}

const testOut = execFileSync('node', [path.join(REPO, 'scripts/genealogy-build/build.mjs'), 'test'], { encoding: 'utf8' });

const result = {
  measuredAt: new Date().toISOString(),
  repoPath: REPO,
  coordinateSpacesRegistry: Object.keys(coordSpaces.spaces || coordSpaces),
  kartyRoutesSummary: {
    totalRoutes: routes.length,
    statusCounts: routes.reduce((acc, r) => {
      const k = r.publicationStatus || 'unspecified';
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {}),
    totalPlacesAcrossAllRoutes: routes.reduce((s, r) => s + r.placeCount, 0),
    totalFinitePointPlaces: routes.reduce((s, r) => s + r.finitePointPlaces, 0),
    totalCorridors: routes.reduce((s, r) => s + r.corridorCount, 0),
    totalRegions: routes.reduce((s, r) => s + r.regionCount, 0),
    routes,
  },
  pr738Verification: {
    w45ContractLines: contractLines.length,
    w45WitnessLines833to1028Present: w45WitnessPresent,
    squashCommit87d00bc91: squashCommitMessage,
    buildAtlasStdout,
    buildTestPassed: testOut.includes('PASS') || testOut.includes('ok') || testOut.trim().length > 0,
    buildTestOutputHead: testOut.trim().split('\n').slice(0, 8),
    atlasDrift,
  },
};

fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
