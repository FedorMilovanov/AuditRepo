#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';

const repoDir = path.resolve(process.argv[2] || '/tmp/gb-product-main-1577');
const outFile = path.resolve(
  process.argv[3] || 'projects/gb-is-my-strength/verification/2026-12-30-resulting-main-1577-reconciliation/evidence/current-main-1577-facts.json',
);
const expectedHead = '1577c857191c0ca705576b20959d66cd4a7c59e0';

function read(relativePath) {
  return fs.readFileSync(path.join(repoDir, relativePath), 'utf8');
}

function readJson(relativePath) {
  return JSON.parse(read(relativePath));
}

function sha256(relativePath) {
  return crypto.createHash('sha256').update(read(relativePath)).digest('hex');
}

function git(args) {
  return execFileSync('git', ['-C', repoDir, ...args], { encoding: 'utf8' }).trim();
}

function gitBlob(relativePath) {
  return git(['rev-parse', `HEAD:${relativePath}`]);
}

function changedPaths(from, pathspecs) {
  const output = execFileSync('git', ['-C', repoDir, 'diff', '--name-only', from, 'HEAD', '--', ...pathspecs], { encoding: 'utf8' });
  return output.split(/\r?\n/).filter(Boolean);
}

function allFiles(relativeRoot) {
  const root = path.join(repoDir, relativeRoot);
  const result = [];
  function walk(current, prefix) {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      const relative = path.join(prefix, entry.name).replaceAll(path.sep, '/');
      if (entry.isDirectory()) walk(full, relative);
      else result.push(relative);
    }
  }
  walk(root, relativeRoot.replaceAll(path.sep, '/'));
  return result;
}

const head = git(['rev-parse', 'HEAD']);
if (head !== expectedHead) {
  throw new Error(`expected Product main ${expectedHead}, got ${head}`);
}

const genealogy = readJson('data/genealogy/genealogy.json');
const persons = genealogy.persons;
const byId = new Map(persons.map((person) => [person.id, person]));
const publishablePersons = readJson('data/genealogy/v2/publishable/persons.json');
const publishableRelations = readJson('data/genealogy/v2/publishable/relations.json');
const publishableMeta = readJson('data/genealogy/v2/publishable/meta.json');
const publishableIds = new Set(publishablePersons.map((person) => person.v1Id));

let danglingChildren = 0;
let asymmetricParentChild = 0;
for (const person of persons) {
  for (const childId of person.children || []) {
    if (!byId.has(childId)) danglingChildren += 1;
    else {
      const child = byId.get(childId);
      if (child.father !== person.id && child.mother !== person.id) asymmetricParentChild += 1;
    }
  }
}

const relationsByFromTo = publishableRelations.filter((relation) => (
  relation.from === 'nahor--gen-11-22'
  || relation.to === 'bethuel--gen-22-22'
  || relation.to === 'nahor--gen-11-26'
));
const routeSource = read('src/pages/rodosloviye/index.astro');
const routeUsesPublishableProjection = [
  'data/genealogy/v2/publishable/persons.json',
  'data/genealogy/v2/publishable/relations.json',
  'adaptPublishableGenealogy',
  'adaptPublishableRelationEvidence',
].every((needle) => routeSource.includes(needle));

const genealogyFiles = allFiles('src/components/genealogy');
const srcFiles = allFiles('src');
const genealogyLegacyPaths = srcFiles.filter((file) => /(?:^|\/)(?:legacy|LEGACY)(?:\/|$)/.test(file) && /genealog|rodosloviye/i.test(file));
const classicImplementationMatches = srcFiles.filter((file) => /genealog|rodosloviye/i.test(file)).filter((file) => {
  const content = read(file);
  return /SpatialAtlasView|atlas=classic|classic-history|classicHistory/i.test(content);
});

const relevantCurrentMainDiff = changedPaths('226411435dc5343749f000c1eb2e98833df13a8f', [
  'data/genealogy',
  'src/components/genealogy',
  'src/components/rodosloviye',
  'src/pages/rodosloviye',
  'scripts/genealogy-build',
  'scripts/genealogy-canonical-kinship-regression-contract.mjs',
  '.github/workflows/genealogy-v2-contract.yml',
  '.github/workflows/genealogy-v2-publishable-contract.yml',
]);
const mapRepairToResultingDiff = changedPaths('58fc13ca18b32515dc9c6ea8ed041bf00df4d81f', [
  'karty/_engine/map-engine.js',
  'scripts/map-engine-correctness-browser-test.mjs',
  '.github/workflows/map-engine-correctness.yml',
]);
const w13Diff = changedPaths('226411435dc5343749f000c1eb2e98833df13a8f', [
  'src/components/karty/avraam/AvraamMap.astro',
  'public/karty/avraam/atlas-w13',
]);

const mapEngine = read('karty/_engine/map-engine.js');
const mapEngineLifecycle = {
  trackedIntervalSet: /const _intervals = new Set\(\)/.test(mapEngine),
  progressUsesTrackedInterval: /const progressInterval = _ti\(/.test(mapEngine),
  zoomUsesTrackedInterval: /zoomRepeatTimer = _ti\(/.test(mapEngine),
  destroyClearsTrackedIntervals: /_intervals\.forEach\(_stopInterval\)/.test(mapEngine),
  cancellationHandlers: ['pointercancel', 'touchcancel', 'blur', 'pagehide'].every((event) => mapEngine.includes(`'${event}'`)),
};

const facts = {
  generatedAtUtc: new Date().toISOString(),
  productRepo: 'FedorMilovanov/gb-is-my-strength',
  productMain: head,
  previousProductMain: '226411435dc5343749f000c1eb2e98833df13a8f',
  exactHead: head === expectedHead,
  genealogy: {
    rawPersonCount: persons.length,
    publishablePersonCount: publishablePersons.length,
    publishableRelationCount: publishableRelations.length,
    nahorSerug: {
      id: 'nahor_serug',
      father: byId.get('nahor_serug')?.father ?? null,
      children: byId.get('nahor_serug')?.children ?? null,
      ref: byId.get('nahor_serug')?.ref ?? null,
    },
    bethuel: {
      id: 'bethuel',
      father: byId.get('bethuel')?.father ?? null,
      ref: byId.get('bethuel')?.ref ?? null,
    },
    nahorHaranPresent: byId.has('nahor_haran'),
    publishableNahorHaranPresent: publishableIds.has('nahor_haran'),
    danglingChildren,
    asymmetricParentChild,
    publishableMetaExternalRefs: publishableMeta.diagnostics?.externalRefs?.length ?? null,
    publishableMetaCounts: publishableMeta.counts,
    relationsTouchingNahorBethuel: relationsByFromTo,
    routeUsesPublishableProjection,
    sourceHashes: {
      genealogy: sha256('data/genealogy/genealogy.json'),
      publishablePersons: sha256('data/genealogy/v2/publishable/persons.json'),
      publishableRelations: sha256('data/genealogy/v2/publishable/relations.json'),
      publishableMeta: sha256('data/genealogy/v2/publishable/meta.json'),
    },
  },
  canonicalCurrentSurface: {
    route: 'src/pages/rodosloviye/index.astro',
    genealogyComponentRoot: 'src/components/genealogy/',
    genealogyComponentFiles: genealogyFiles.map((file) => file.replace('src/components/genealogy/', '')),
    genealogyLegacyPaths,
    classicImplementationMatches,
    componentBlobs: {
      route: gitBlob('src/pages/rodosloviye/index.astro'),
      tree: gitBlob('src/components/genealogy/GenealogyTree.tsx'),
      adapter: gitBlob('src/components/genealogy/publishableAdapter.mjs'),
    },
    relevantCurrentMainDiffFrom226411435: relevantCurrentMainDiff,
    w13DiffFrom226411435: w13Diff,
    disposition: 'Canonical native genealogy remains current; no current-main SpatialAtlas/classic implementation or genealogy legacy retirement was established.',
  },
  mapPathStability: {
    fromMapRepairMerge: '58fc13ca18b32515dc9c6ea8ed041bf00df4d81f',
    toResultingMain: head,
    comparedPaths: [
      'karty/_engine/map-engine.js',
      'scripts/map-engine-correctness-browser-test.mjs',
      '.github/workflows/map-engine-correctness.yml',
    ],
    changedPaths: mapRepairToResultingDiff,
    unchanged: mapRepairToResultingDiff.length === 0,
  },
  mapEngineResultingMain: {
    merge: '58fc13ca18b32515dc9c6ea8ed041bf00df4d81f',
    pullRequest: 2627,
    workflowRun: 52646614658,
    workflowConclusion: 'success',
    contractJob: 'correctness-contract',
    lifecycleChecks: mapEngineLifecycle,
    allLifecycleChecksPresent: Object.values(mapEngineLifecycle).every(Boolean),
  },
  sourceLinkResultingMain: {
    merge: expectedHead,
    pullRequest: 2631,
    workflowRun: 52655323669,
    workflowConclusion: 'success',
    sourceLinksJob: 'source-links',
    sourceLinkAuditStep: 'Source link audit (production-like dist)',
    hardErrorsOnResultingMain: 0,
    disposition: 'Dead source locators were replaced; incomplete TLS chains are guarded as warnings only after leaf validity, hostname and reachability checks.',
  },
  candidateBoundaries: {
    product2614: {
      head: '43fa248f67549b8226029ee78add5715deccb8a5',
      state: 'OPEN_DRAFT',
      disposition: 'candidate-only; not resulting-main evidence',
    },
    product2632: {
      head: '4a0ce6f719b32fc32a2fd5aeeccc750db3fe952e',
      state: 'OPEN_DRAFT',
      disposition: 'isolated research/component-lab/rodosloviye candidate; no public route, generator, dependency or release mutation admitted',
    },
    auditRepo930: {
      head: '6500429fc04e2efd5661e614d3b350fb1323c019',
      state: 'OPEN_DRAFT',
      disposition: 'frames and inventory are candidate evidence only; no current-main closure or Product release acceptance',
    },
  },
  arithmeticDisposition: {
    directBefore: 44,
    directRetired: 2,
    directAfter: 42,
    improvements: 3,
    residual: 1,
    systems: 20,
    activeAfter: 66,
    auditRepoWave15Followup: {
      pullRequest: 934,
      commit: '2a72050d4b00856728d0044c11516675c69a6918',
      additionalRetiredRow: 'GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED',
      disposition: 'stale/invalid candidate-only row; current-main genealogy contract passes on Product 1577c857',
      finalDirect: 41,
      finalActive: 65,
    },
  },
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(facts, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  productMain: facts.productMain,
  exactHead: facts.exactHead,
  genealogy: {
    rawPersonCount: facts.genealogy.rawPersonCount,
    publishablePersonCount: facts.genealogy.publishablePersonCount,
    publishableRelationCount: facts.genealogy.publishableRelationCount,
    bethuelFather: facts.genealogy.bethuel.father,
    nahorHaranPresent: facts.genealogy.nahorHaranPresent,
    danglingChildren: facts.genealogy.danglingChildren,
    asymmetricParentChild: facts.genealogy.asymmetricParentChild,
  },
  relevantCurrentMainDiffFrom226411435: relevantCurrentMainDiff,
  w13DiffFrom226411435: w13Diff,
  mapPathStability: facts.mapPathStability,
  mapEngineLifecycle: facts.mapEngineResultingMain.lifecycleChecks,
  arithmetic: facts.arithmeticDisposition,
}, null, 2));
