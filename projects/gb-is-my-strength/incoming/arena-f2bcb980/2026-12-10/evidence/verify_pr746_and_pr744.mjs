import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = process.argv[2] || '/tmp/gb-product';
const OUT = path.resolve('projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/pr746-and-pr744-verification.json');

// 1. PR #746: 28 blob SHAs identical between 87d00bc91 and 850a1ca48
const EXPECTED_BLOBS = {
  'src/pages/rodosloviye/index.astro': 'f62a2af15cab271be514b715fd557596b6414a4b',
  'src/components/genealogy/GenealogyTree.tsx': '11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f',
  'src/components/genealogy/GenealogyTree.css': '03c167a6bbb54fbc31d42b60b813539d17ef2f73',
  'src/components/genealogy/layout.ts': '0e268f6b7475adb5fa0863dfdb8e00295b035052',
  'src/components/genealogy/semanticGraph.ts': 'e43ef415ea536c95a667e6d34710e37ca056b1cd',
  'src/components/genealogy/publishableAdapter.mjs': '8c526e86892d7b946b3480aecca01f2d4b75ca9c',
  'data/genealogy/v2/publishable/persons.json': '18a746e0cec96f8f0d0f5468fc6fd23532900a65',
  'data/genealogy/v2/publishable/relations.json': 'a7a9ba0b9790b679508275c541bc1c95c7fb0fb9',
  'data/genealogy/v2/publishable/meta.json': '21e354f8a7d34254640f543a665c706edd1f285e',
  'data/genealogy/v2/publishable/textual-assertions.json': '42e44a9eb82e6f1fbf26b98a49351abc2c91bbd93'.slice(0, 40), // fixed below
};
// Full exact 28 entries
const BLOBS_28 = [
  ['src/pages/rodosloviye/index.astro', 'f62a2af15cab271be514b715fd557596b6414a4b'],
  ['src/components/genealogy/GenealogyTree.tsx', '11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f'],
  ['src/components/genealogy/GenealogyTree.css', '03c167a6bbb54fbc31d42b60b813539d17ef2f73'],
  ['src/components/genealogy/layout.ts', '0e268f6b7475adb5fa0863dfdb8e00295b035052'],
  ['src/components/genealogy/semanticGraph.ts', 'e43ef415ea536c95a667e6d34710e37ca056b1cd'],
  ['src/components/genealogy/publishableAdapter.mjs', '8c526e86892d7b946b3480aecca01f2d4b75ca9c'],
  ['data/genealogy/v2/publishable/persons.json', '18a746e0cec96f8f0d0f5468fc6fd23532900a65'],
  ['data/genealogy/v2/publishable/relations.json', 'a7a9ba0b9790b679508275c541bc1c95c7fb0fb9'],
  ['data/genealogy/v2/publishable/meta.json', '21e354f8a7d34254640f543a665c706edd1f285e'],
  ['data/genealogy/v2/publishable/textual-assertions.json', '42e44a9eb82e6f1fbf26b98a49390ee69351abc2'],
  ['data/genealogy/v2/groups.json', '4c03c44e2ed98632874ef01190cfb542c91bbd93'],
  ['data/genealogy/v2/build/layout-l0.json', 'ab042205784cc9f732c243e65fc50501e948798e'],
  ['data/genealogy/v2/build/layout-l1-tribes-12.json', '8207513b9b24cfd62ec1be8a5e82a93758f632b8'],
  ['karty/pavel/index.html', '87fad21375f91e7081d64e65ec5706fbfba86a6f'],
  ['karty/pavel/route.json', '468497c8462019fbcf63acaa4a77f8e8f474a5de'],
  ['karty/revelation/index.html', 'cdd5846c0eab5af33be78147c8de8ece8f4be47d'],
  ['karty/revelation/route.json', '6e271aa5b6389fa1e2e27f4942a0f7a2ffc8261a'],
  ['karty/_engine/map-engine.js', '213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19'],
  ['src/components/karty/avraam/AvraamMap.astro', '6292ccead33f944e7c7b75789afda1cdb06500cd'],
  ['src/components/karty/ishod/IshodMap.astro', 'f3a831615735a4f8d040eed2eb51ab91a16c9a31'],
  ['data/atlas/coordinate-spaces.json', '3c6e2e2c851eeb3a966979121e369861c601c0e3'],
  ['scripts/lib/sheet-engine.js', '854af38e9b3f378a2b4b98b56d6885a49496e881'],
  ['scripts/atlas-build-sheet.js', 'c90787f10eddbda56cafdd26db63100d3219fbc1'],
  ['scripts/atlas-export-sheet.js', '69aa2c45413c7d83f140e19d7f8e8647f0a05379'],
  ['docs/ATLAS-CONTRACT-2026-07-10.md', '55eee089626fce8f37c6329467f44af00964366e'],
  ['docs/ATLAS-VISUAL-QA-MARATHON-PROTOCOL-2026-08-02.md', 'eed1b6d80dee29e798361951a8dc6eafb5e47127'],
  ['docs/GENEALOGY-DEVELOPMENT.md', 'cbaba70923821ebfac88085df44688d5a9f89736'],
  ['docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md', '0a9bc4b273c064b162abd68ba89e11f866575875'],
];

const gitBlob = (rev, filePath) =>
  execFileSync('git', ['-C', REPO, 'rev-parse', `${rev}:${filePath}`], { encoding: 'utf8' }).trim();

const blobChecks = BLOBS_28.map(([p, expected]) => {
  const sha87d = gitBlob('87d00bc91a6a06e649b95b2e4ac3500c2779c48d', p);
  const sha850 = gitBlob('850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5', p);
  return { path: p, expected, sha87d, sha850, matchesExpected: sha850 === expected, sameAcrossBothCommits: sha87d === sha850 };
});

// 2. Publishable Genealogy invariants claimed in PR #746
const personsJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
const relsJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
const metaJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/meta.json'), 'utf8'));
const assertionsJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/textual-assertions.json'), 'utf8'));
const groupsJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/groups.json'), 'utf8'));

const persons = personsJson.persons || personsJson;
const relations = relsJson.relations || relsJson;
const assertions = assertionsJson.assertions || assertionsJson;

const idSet = new Set(persons.map(p => p.id));
const v1IdSet = new Set(persons.map(p => p.v1Id).filter(Boolean));
const idEqualsV1IdCount = persons.filter(p => p.id === p.v1Id).length;

const relCountsByKind = {};
let relReviewed = 0, relPending = 0, directScripture = 0;
let explicitFieldParents = 0, explicitFieldPending = 0;
let motherRels = 0, motherRelsReviewed = 0;
const motherIds = new Set();

for (const r of relations) {
  relCountsByKind[r.kind] = (relCountsByKind[r.kind] || 0) + 1;
  const status = r.evidence?.refsStatus || '';
  if (status === 'editorially-reviewed') relReviewed++;
  else relPending++;
  if (r.evidence?.directScripture || r.evidence?.basis === 'direct-scripture') directScripture++;
  if (r.kind === 'parent' && r.authority === 'curated-v1-explicit-field') {
    explicitFieldParents++;
    if (status !== 'editorially-reviewed') explicitFieldPending++;
  }
  if (r.kind === 'parent' && r.role === 'mother') {
    motherRels++;
    if (status === 'editorially-reviewed') motherRelsReviewed++;
    motherIds.add(r.from);
  }
}

const clusterMemberIds = new Set();
for (const c of (groupsJson.clusters || [])) {
  for (const m of (c.members || [])) if (idSet.has(m)) clusterMemberIds.add(m);
}
const outsideClusters = persons.filter(p => !clusterMemberIds.has(p.id));
const outsideNames = outsideClusters.map(p => p.ru?.name || p.name || p.id).sort((a, b) => a.localeCompare(b, 'ru'));
const mothersOutsideClusters = [...motherIds].filter(id => !clusterMemberIds.has(id));
const mothersInsideClusters = [...motherIds].filter(id => clusterMemberIds.has(id));

const assertionsWithCrosswalk = assertions.filter(a => Boolean(a.relationCrosswalk && (Array.isArray(a.relationCrosswalk) ? a.relationCrosswalk.length > 0 : Object.keys(a.relationCrosswalk).length > 0))).length;

// 3. PR #744: scripts/atlas-labels.js generated output / partition + map-engine.js v0.60 vs ATLAS-CONTRACT v0.52
const labelsMod = await import(path.join(REPO, 'scripts/atlas-labels.js'));
const placesDir = path.join(REPO, 'data/atlas/places');
const placeFilesAll = fs.readdirSync(placesDir).filter(f => f.endsWith('.json')).sort();
const placeCards = placeFilesAll.filter(f => !f.startsWith('_')).map(f => JSON.parse(fs.readFileSync(path.join(placesDir, f), 'utf8'))).filter(p => typeof p.id === 'string' && p.id.length > 0);
const labelsOut = labelsMod.buildLabelsPayload ? labelsMod.buildLabelsPayload(placeCards, []) : null;

const genDir = path.join(REPO, 'data/atlas/generated');
const genFiles = fs.existsSync(genDir) ? fs.readdirSync(genDir).sort() : [];
const labelsGenPath = genFiles.find(f => f.includes('label')) ? path.join(genDir, genFiles.find(f => f.includes('label'))) : null;
const genReport = labelsGenPath ? JSON.parse(fs.readFileSync(labelsGenPath, 'utf8')) : null;

const mapEngineHead = fs.readFileSync(path.join(REPO, 'karty/_engine/map-engine.js'), 'utf8').split('\n').slice(0, 15).join('\n');
const atlasContractHead = fs.readFileSync(path.join(REPO, 'docs/ATLAS-CONTRACT-2026-07-10.md'), 'utf8').split('\n').slice(0, 60).join('\n');

const result = {
  measuredAt: new Date().toISOString(),
  repoPath: REPO,
  pr746Verification: {
    blobsTotal: blobChecks.length,
    all28MatchExpected: blobChecks.every(b => b.matchesExpected),
    all28UnchangedBetween87dAnd850: blobChecks.every(b => b.sameAcrossBothCommits),
    personsCount: persons.length,
    uniqueIdCount: idSet.size,
    uniqueV1IdCount: v1IdSet.size,
    idEqualsV1IdCount,
    relationsTotal: relations.length,
    relCountsByKind,
    relReviewed,
    relPending,
    directScripture,
    explicitFieldParents,
    explicitFieldPending,
    motherRels,
    motherRelsReviewed,
    motherSourcesTotal: motherIds.size,
    mothersInsideClustersCount: mothersInsideClusters.length,
    mothersOutsideClustersCount: mothersOutsideClusters.length,
    outsideClustersCount: outsideClusters.length,
    outsideClustersNames: outsideNames,
    assertionsCount: assertions.length,
    assertionsKeysSample: assertions[0] ? Object.keys(assertions[0]) : [],
    assertionsWithCrosswalk,
    metaCounts: metaJson.counts || null,
  },
  pr744Verification: {
    placeCardsCount: placeCards.length,
    generatedAtlasFiles: genFiles,
    atlasLabelsReport: genReport ? {
      report: genReport.report || null,
      placedByTier: (genReport.labels || []).reduce((a, l) => { a[l.tier || l.detailTier || 'unknown'] = (a[l.tier || l.detailTier || 'unknown'] || 0) + 1; return a; }, {}),
      topKeys: Object.keys(genReport),
    } : null,
    buildLabelsPayloadSummary: labelsOut ? {
      report: labelsOut.report,
      placedByTier: (labelsOut.labels || []).reduce((a, l) => { a[l.tier || l.detailTier || 'unknown'] = (a[l.tier || l.detailTier || 'unknown'] || 0) + 1; return a; }, {}),
    } : null,
    mapEngineVersionLine: mapEngineHead.split('\n').find(l => l.includes('v0.')) || null,
    atlasContractMentionsV052: atlasContractHead.includes('v0.52'),
  },
};

fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
