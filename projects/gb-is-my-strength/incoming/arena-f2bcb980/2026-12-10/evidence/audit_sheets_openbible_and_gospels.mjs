import fs from 'node:fs';
import path from 'node:path';

const REPO = process.argv[2] || '/tmp/gb-product';
const OUT = path.resolve('projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/sheets-openbible-gospels-audit.json');

// 1. Audit all 11 audit/atlas-preview/sheet-*.html + 5 map-*.html
const previewDir = path.join(REPO, 'audit/atlas-preview');
const previewFiles = fs.readdirSync(previewDir).sort();
const sheetReports = previewFiles.filter(f => f.startsWith('sheet-') && f.endsWith('.html')).map(f => {
  const txt = fs.readFileSync(path.join(previewDir, f), 'utf8');
  const svgMatch = txt.match(/<svg[\s\S]*?<\/svg>/);
  const svg = svgMatch ? svgMatch[0] : '';
  return {
    file: f,
    htmlBytes: Buffer.byteLength(txt, 'utf8'),
    svgBytes: Buffer.byteLength(svg, 'utf8'),
    filters: (svg.match(/<filter\b/g) || []).length,
    feTurbulence: (svg.match(/<feTurbulence\b/g) || []).length,
    feGaussianBlur: (svg.match(/<feGaussianBlur\b/g) || []).length,
    filterAttrUses: (svg.match(/\bfilter="url\(/g) || []).length,
    paths: (svg.match(/<path\b/g) || []).length,
    texts: (svg.match(/<text\b/g) || []).length,
    uses: (svg.match(/<use\b/g) || []).length,
    symbols: (svg.match(/<symbol\b/g) || []).length,
  };
});

// 2. Audit openbible-mapping.json, places-draft.json, review-decisions.json, pihahiroth-authority.json
const openbible = JSON.parse(fs.readFileSync(path.join(REPO, 'data/atlas/openbible-mapping.json'), 'utf8'));
const placesDraft = JSON.parse(fs.readFileSync(path.join(REPO, 'data/atlas/places-draft.json'), 'utf8'));
const reviewDecisions = JSON.parse(fs.readFileSync(path.join(REPO, 'data/atlas/review-decisions.json'), 'utf8'));
const pihaAuth = JSON.parse(fs.readFileSync(path.join(REPO, 'karty/ishod/pihahiroth-authority.json'), 'utf8'));

// 3. Audit Gospel sequences + textual-assertions.json (find the exact 2 without relationCrosswalk)
const gospelSeq = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/gospel-sequences.json'), 'utf8'));
const assertionsRaw = JSON.parse(fs.readFileSync(path.join(REPO, 'data/genealogy/v2/publishable/textual-assertions.json'), 'utf8'));
const assertions = assertionsRaw.assertions || assertionsRaw;
const mt = (gospelSeq.sequences || []).find(s => s.id === 'matthew')?.occurrences || [];
const lk = (gospelSeq.sequences || []).find(s => s.id === 'luke')?.occurrences || [];

const mtSet = new Map();
for (const o of mt) mtSet.set(o.personId, (mtSet.get(o.personId) || []).concat(o.position));
const lkSet = new Map();
for (const o of lk) lkSet.set(o.personId, (lkSet.get(o.personId) || []).concat(o.position));

const sharedIds = [...mtSet.keys()].filter(id => lkSet.has(id));
const unmatchedAssertions = assertions.filter(a => !a.relationCrosswalk || (Array.isArray(a.relationCrosswalk) && a.relationCrosswalk.length === 0) || (!Array.isArray(a.relationCrosswalk) && Object.keys(a.relationCrosswalk).length === 0));
// Also check relationCrosswalk schema specifically (`matched` / `relationKind` / `status`)
const assertionsWithoutMatchedRelation = assertions.filter(a => {
  const cw = a.relationCrosswalk;
  if (!cw) return true;
  return cw.status !== 'matched-publishable-relation';
});

const result = {
  measuredAt: new Date().toISOString(),
  repoPath: REPO,
  sheetsAudit: {
    sheetCount: sheetReports.length,
    totalHtmlBytes: sheetReports.reduce((s, r) => s + r.htmlBytes, 0),
    totalSvgBytes: sheetReports.reduce((s, r) => s + r.svgBytes, 0),
    sheetsWithFilters: sheetReports.filter(r => r.filters > 0 || r.filterAttrUses > 0).length,
    sheets: sheetReports,
  },
  atlasSupportingData: {
    openbibleOverridesCount: Object.keys(openbible.overrides || {}).length,
    openbibleNoMatchCount: Array.isArray(openbible.noMatch) ? openbible.noMatch.length : Object.keys(openbible.noMatch || {}).length,
    placesDraftStats: placesDraft.stats || null,
    placesDraftCount: Array.isArray(placesDraft.places) ? placesDraft.places.length : 0,
    reviewDecisionsCounts: Object.fromEntries(Object.entries(reviewDecisions).filter(([k]) => !k.startsWith('$')).map(([k, v]) => [k, Array.isArray(v) ? v.length : (typeof v === 'object' && v ? Object.keys(v).length : 1)])),
    pihahirothAuthorityKeys: Object.keys(pihaAuth),
    pihahirothCandidateIds: (pihaAuth.candidates || pihaAuth.corridors || []).map(c => c.id || c.featureId || c.name),
  },
  gospelsAndAssertions: {
    matthewCount: mt.length,
    lukeCount: lk.length,
    sharedPersonIdsCount: sharedIds.length,
    sharedPersonIds: sharedIds,
    assertionsTotal: assertions.length,
    assertionsSampleCrosswalk: assertions[0]?.relationCrosswalk || null,
    unmatchedAssertionsCount: assertionsWithoutMatchedRelation.length,
    unmatchedAssertions: assertionsWithoutMatchedRelation.map(a => ({
      id: a.id,
      sequenceId: a.sequenceId,
      position: a.position,
      assertion: a.assertion,
      fromPersonId: a.fromPersonId,
      toPersonId: a.toPersonId,
      relationCrosswalk: a.relationCrosswalk,
    })),
  },
};

fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
