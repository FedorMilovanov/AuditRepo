#!/usr/bin/env node
/**
 * Wave 5 reproducible verification script (read-only against GB refs/remotes/origin/pr-2614 & pr-2622).
 * Uses Node >= 22 --experimental-strip-types to execute actual Product modules from git worktrees/extracts.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const repoArgIdx = args.indexOf('--repo');
const GB_REPO = repoArgIdx >= 0 ? args[repoArgIdx + 1] : '/tmp/gb-product';
const OUT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'evidence');
fs.mkdirSync(OUT_DIR, { recursive: true });

function gitShow(ref, filePath) {
  return execFileSync('git', ['-C', GB_REPO, 'show', `${ref}:${filePath}`], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function materializeFiles(ref, targetDir, files) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  for (const rel of files) {
    const abs = path.join(targetDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, gitShow(ref, rel), 'utf8');
  }
}

async function main() {
  const probeRoot = '/tmp/gb-w5-probe';
  const dir2614 = path.join(probeRoot, 'pr2614');
  const dir2622 = path.join(probeRoot, 'pr2622');

  materializeFiles('refs/remotes/origin/pr-2614', dir2614, [
    'src/components/genealogy/atlasProjection.ts',
    'src/components/genealogy/spatialScene.ts',
    'src/components/genealogy/semanticGraph.ts',
    'src/components/genealogy/types.ts',
    'src/components/genealogy/theme.ts',
    'src/components/genealogy/publishableAdapter.mjs',
    'src/components/genealogy/publishableAdapter.d.ts',
    'src/components/genealogy/gospelSequences.ts',
    'src/components/genealogy/focusGraph.ts',
    'src/components/genealogy/layout.ts',
    'src/components/genealogy/search.ts',
    'data/genealogy/genealogy.json',
    'data/genealogy/gospel-sequences.json',
    'data/genealogy/v2/persons.json',
    'data/genealogy/v2/edges.json',
    'data/genealogy/v2/publishable/persons.json',
    'data/genealogy/v2/publishable/relations.json',
    'public/karty/avraam/atlas-w13/6f8cd126bad3ca8f-map-engine.js',
  ]);

  materializeFiles('refs/remotes/origin/pr-2622', dir2622, [
    'scripts/lib/note-registry.mjs',
    'scripts/lib/reader-desktop-contract.js',
    'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro',
    'src/components/article-pilots/_shared/ReaderRail.astro',
    'src/components/article-pilots/_shared/ReaderRailFrame.astro',
    'src/components/article-pilots/_shared/ReaderIntegratedRailToggle.astro',
    'research/reader-w57-pilot/assets/reader_argon_first.css',
    'research/reader-w57-pilot/assets/reader_universal_preview.js',
    'scripts/reader-controls-residual-browser-contract.mjs',
  ]);

  // ── PART A: PR #2614 (Unified 3D/2D Tree, Nahor lineage, Kinship Navigation, W13) ──
  const { atlasProjection } = await import(pathToFileURL(path.join(dir2614, 'src/components/genealogy/atlasProjection.ts')).href);
  const {
    resolveSpatialScene,
    sceneStops,
    relativeStop,
    SPATIAL_CLUSTER_DEFS,
  } = await import(pathToFileURL(path.join(dir2614, 'src/components/genealogy/spatialScene.ts')).href);
  const { findFamilyPath } = await import(pathToFileURL(path.join(dir2614, 'src/components/genealogy/semanticGraph.ts')).href);

  // 1. Orthographic projection accuracy & 2D/3D camera clamp asymmetry
  let maxInverseErr = 0;
  for (let yaw = -32; yaw <= 32; yaw += 8) {
    for (let tilt = 0; tilt <= 35; tilt += 5) {
      const p = atlasProjection(yaw, tilt);
      for (const [x, y] of [[0, 0], [320, -180], [-512.5, 240.25], [900, 450]]) {
        const proj = p.project(x, y, 0);
        const inv = p.unproject(proj.x, proj.y);
        const err = Math.hypot(inv.x - x, inv.y - y);
        if (err > maxInverseErr) maxInverseErr = err;
      }
    }
  }
  const projMaxAngle = atlasProjection(32, 35);
  const screenSpanAt32_35 = {
    xScale: projMaxAngle.project(1, 0, 0).x,
    yScale: projMaxAngle.project(0, 1, 0).y,
    shearFromX: projMaxAngle.project(1, 0, 0).y,
    unproject100px: projMaxAngle.unproject(100, 100),
  };

  // 2. Load publishable data & check Nahor / Milcah / Haran lineage
  const v1 = JSON.parse(fs.readFileSync(path.join(dir2614, 'data/genealogy/genealogy.json'), 'utf8'));
  const pubPersonsRaw = JSON.parse(fs.readFileSync(path.join(dir2614, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
  const pubRelsRaw = JSON.parse(fs.readFileSync(path.join(dir2614, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
  const v2PersonsRaw = JSON.parse(fs.readFileSync(path.join(dir2614, 'data/genealogy/v2/persons.json'), 'utf8'));

  const v1Persons = v1.persons;
  const pubPersonsList = Array.isArray(pubPersonsRaw) ? pubPersonsRaw : pubPersonsRaw.persons;
  const pubRels = Array.isArray(pubRelsRaw) ? pubRelsRaw : pubRelsRaw.relations;
  const v2PersonsList = Array.isArray(v2PersonsRaw) ? v2PersonsRaw : v2PersonsRaw.persons;

  const v1ById = new Map(v1Persons.map(p => [p.id, p]));
  const pubByV1Id = new Map(pubPersonsList.filter(p => p.v1Id).map(p => [p.v1Id, p]));
  // Build Runtime Person[] + RuntimeGenealogyRelation[] matching publishableAdapter behavior
  const v2ToV1 = new Map(pubPersonsList.filter(p => p.v1Id).map(p => [p.id, p.v1Id]));
  const runtimeRelations = pubRels
    .filter(r => v2ToV1.has(r.from) && v2ToV1.has(r.to))
    .map((r, idx) => ({
      id: `${r.kind}:${v2ToV1.get(r.from)}->${v2ToV1.get(r.to)}:${idx}`,
      kind: r.kind,
      from: v2ToV1.get(r.from),
      to: v2ToV1.get(r.to),
      role: r.role ?? null,
      authority: r.authority,
      evidence: r.evidence,
      note: r.note ?? null,
    }));

  const nahorAudit = {
    v1Count: v1Persons.length,
    publishableCount: pubPersonsList.length,
    nahorSerugChildren: v1ById.get('nahor_serug')?.children ?? null,
    nahorHaranV1: v1ById.get('nahor_haran') ?? null,
    bethuelFatherV1: v1ById.get('bethuel')?.father ?? null,
    milcahInV2Persons: v2PersonsList.some(p => p.id === 'milcah--gen-11-29'),
    milcahInV1: v1ById.has('milcah') || v1Persons.some(p => /милк/i.test(p.name?.ru ?? '')),
    milcahInPublishable: pubPersonsList.some(p => p.id === 'milcah--gen-11-29'),
    haranChildrenV1: v1ById.get('haran')?.children ?? null,
    nahorHaranSpouseV1: v1ById.get('nahor_haran')?.spouse ?? null,
    nahorHaranParentEdgeRefs: runtimeRelations
      .filter(r => r.from === 'nahor_haran' || r.to === 'nahor_haran')
      .map(r => ({ kind: r.kind, from: r.from, to: r.to, refs: r.evidence?.refs })),
  };

  // 3. Evaluate relativeStop() coverage across L0 and L1 scenes
  const scene = resolveSpatialScene(v1Persons, 'all', 'all', runtimeRelations);
  const l0Stops = sceneStops(scene, null, null, null);
  const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  function measureRelativeStopCoverage(stops) {
    const perStop = stops.map(s => {
      const hits = {};
      for (const k of keys) {
        const idx = relativeStop(stops, runtimeRelations, s.person.id, k);
        hits[k] = idx >= 0 ? stops[idx].person.id : null;
      }
      const anyHit = Object.values(hits).some(Boolean);
      return { id: s.person.id, name: s.person.name.ru, anyHit, hits };
    });
    return {
      totalStops: stops.length,
      stopsWithZeroArrowHits: perStop.filter(x => !x.anyHit).map(x => x.id),
      perStop,
    };
  }

  const l0Coverage = measureRelativeStopCoverage(l0Stops);

  // Check L1 abraham-descendants & tribes-12 stops
  const l1Scenes = {};
  for (const cluster of scene.clusters) {
    const members = cluster.members;
    // Also mimic L1 stops from cluster members
    const syntheticL1Stops = members.map(p => ({ person: p }));
    l1Scenes[cluster.id] = {
      memberCount: members.length,
      hasNahorHaran: members.some(m => m.id === 'nahor_haran'),
      hasNahorSerug: members.some(m => m.id === 'nahor_serug'),
      zeroHitMembers: measureRelativeStopCoverage(syntheticL1Stops).stopsWithZeroArrowHits,
    };
  }

  // 4. Evaluate findFamilyPath() on key kinship queries
  const pathPairs = [
    ['rebekah', 'isaac'],
    ['nahor_haran', 'abram'],
    ['nahor_haran', 'lot'],
    ['nahor_haran', 'nahor_serug'],
    ['abram', 'jesus'],
    ['terah', 'sarah'],
    ['laban', 'jacob'],
  ];
  const kinshipPaths = pathPairs.map(([a, b]) => {
    const steps = findFamilyPath(runtimeRelations, a, b);
    return {
      from: a,
      to: b,
      length: steps.length,
      steps: steps.map(s => ({ kind: s.kind, from: s.from, to: s.to, refsCount: s.evidence?.refs?.length ?? 0 })),
    };
  });

  // 5. Verify atlas-w13 map-engine in PR #2614 still carries W13 uncalibrated + unbound afterprint map
  const w13Src = fs.readFileSync(path.join(dir2614, 'public/karty/avraam/atlas-w13/6f8cd126bad3ca8f-map-engine.js'), 'utf8');
  const w13Lines = w13Src.split('\n');
  const w13Check = {
    line4240HasUncalibrated: /kmPerUnit:\s*null\s*,\s*scaleStatus:\s*'uncalibrated'/.test(w13Lines[4239] || ''),
    line5603HasUnboundMapRefresh: /map\.refreshLabels\(\)/.test(w13Lines[5602] || ''),
    hasMapVarDeclarationInScope: /\b(?:const|let|var)\s+map\s*=/.test(w13Lines.slice(4238).join('\n')),
  };

  // ── PART B: PR #2622 (Reader Shared Rail, Notes, Palettes, 3 CI Failures) ──
  const { collectAndProjectHtml } = await import(pathToFileURL(path.join(dir2622, 'scripts/lib/note-registry.mjs')).href);
  const hermBody = fs.readFileSync(path.join(dir2622, 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'), 'utf8');
  const bodyStart = hermBody.lastIndexOf('---');
  const hermFragment = bodyStart >= 0 ? hermBody.slice(bodyStart + 3) : hermBody;
  const hermHtml = `<html><head></head><body><main><article>${hermFragment}</article></main></body></html>`;
  const projected = collectAndProjectHtml(hermHtml, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');

  const markerAriaLabels = [...projected.html.matchAll(/<span\b([^>]*)>/g)]
    .map(m => m[1])
    .filter(attrs => /\bclass="[^"]*\bfn-marker\b/.test(attrs) && /\bdata-note-id=/.test(attrs))
    .map(attrs => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');
  const endnoteBackLabels = [...projected.html.matchAll(/<a\b([^>]*)>/g)]
    .map(m => m[1])
    .filter(attrs => /\bclass="gb-note-endnotes__back"/.test(attrs))
    .map(attrs => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');
  const doveNotes = projected.notes.filter(n => n.visibleOrdinal === null);
  const duplicateMarkerLabels = markerAriaLabels.filter((l, i, arr) => arr.indexOf(l) !== i);
  const duplicateBackLabels = endnoteBackLabels.filter((l, i, arr) => arr.indexOf(l) !== i);

  const noteRegistryAudit = {
    totalNotes: projected.notes.length,
    numberedNotes: projected.notes.filter(n => n.visibleOrdinal !== null).length,
    doveExplanations: doveNotes.length,
    uniqueMarkerAccessibleNames: new Set(markerAriaLabels).size,
    duplicateMarkerLabels: [...new Set(duplicateMarkerLabels)],
    uniqueBackLinkAccessibleNames: new Set(endnoteBackLabels).size,
    duplicateBackLabels: [...new Set(duplicateBackLabels)],
    errorsFromNoteRegistry: projected.errors,
  };

  // Check sharedFrame() conflict in PR #2622
  const readerRailSrc = fs.readFileSync(path.join(dir2622, 'src/components/article-pilots/_shared/ReaderRail.astro'), 'utf8');
  const argonCssSrc = fs.readFileSync(path.join(dir2622, 'research/reader-w57-pilot/assets/reader_argon_first.css'), 'utf8');
  const residualContractSrc = fs.readFileSync(path.join(dir2622, 'scripts/reader-controls-residual-browser-contract.mjs'), 'utf8');
  const railFrameSrc = fs.readFileSync(path.join(dir2622, 'src/components/article-pilots/_shared/ReaderRailFrame.astro'), 'utf8');

  const sharedFrameAudit = {
    hrailHomeHiddenGlobally: /\.hrail-home\s*\{display:none\}/.test(readerRailSrc),
    argonOverridesHrailHomeDisplay: /\.hrail-home\s*\{[^}]*display:\s*(?:grid|flex|inline-flex)/.test(argonCssSrc),
    argonPaperBgHexForPaperPalette: argonCssSrc.match(/\[data-reader-palette="paper"\]\s*\{[^}]*--np-u-paper:([^;]+)/)?.[1] ?? null,
    sharedFrameExpectsHermBg: residualContractSrc.match(/hermenevticheskaya-[^)]*\)\s*assert\.equal\(snapshot\.background,\s*'([^']+)'/)?.[1] ?? null,
    sharedFrameExpectsControlCount: Number(residualContractSrc.match(/assert\.equal\(snapshot\.controls\.length,\s*(\d+)/)?.[1] ?? 0),
    auditEditorNotesHardcodesDupes: /assert\.deepEqual\(notes\.descriptions,\s*\['Пояснение переводчика',\s*'Пояснение переводчика'\]\)/.test(residualContractSrc),
    readerRailFrameSetsHmSettingsAriaControls: /aria-controls=\{seriesSheet \? 'gillSettingsOverlay' : 'hmSettings'\}/.test(railFrameSrc),
  };

  const report = {
    generatedAt: '2026-12-29',
    pr2614: {
      headSha: execFileSync('git', ['-C', GB_REPO, 'rev-parse', 'refs/remotes/origin/pr-2614'], { encoding: 'utf8' }).trim(),
      atlasProjection: {
        maxInverseErrorPx: Number(maxInverseErr.toExponential(3)),
        screenSpanAtMaxAngles32_35: screenSpanAt32_35,
      },
      nahorAudit,
      l0RelativeStopCoverage: {
        totalStops: l0Coverage.totalStops,
        stopsWithZeroArrowHits: l0Coverage.stopsWithZeroArrowHits,
        brokenCount: l0Coverage.stopsWithZeroArrowHits.length,
      },
      l1ClustersSummary: l1Scenes,
      kinshipPaths,
      w13Check,
    },
    pr2622: {
      headSha: execFileSync('git', ['-C', GB_REPO, 'rev-parse', 'refs/remotes/origin/pr-2622'], { encoding: 'utf8' }).trim(),
      noteRegistryAudit,
      sharedFrameAudit,
    },
  };

  // Sanity assertions
  assert.equal(noteRegistryAudit.totalNotes, 116);
  assert.equal(noteRegistryAudit.uniqueMarkerAccessibleNames, 115);
  assert.equal(w13Check.line4240HasUncalibrated, true);
  assert.equal(w13Check.line5603HasUnboundMapRefresh, true);
  assert.equal(nahorAudit.bethuelFatherV1, 'nahor_haran');

  const outPath = path.join(OUT_DIR, 'wave5-pr2614-pr2622-audit.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ ok: true, outPath, summary: {
    pr2614MaxInvErr: report.pr2614.atlasProjection.maxInverseErrorPx,
    pr2614L0BrokenArrowStops: report.pr2614.l0RelativeStopCoverage.stopsWithZeroArrowHits,
    pr2614MilcahInPublishable: nahorAudit.milcahInPublishable,
    pr2614W13StillBroken: w13Check,
    pr2622Notes: `${noteRegistryAudit.uniqueMarkerAccessibleNames}/${noteRegistryAudit.totalNotes}`,
    pr2622DupLabels: noteRegistryAudit.duplicateMarkerLabels,
    pr2622SharedFrameAudit: sharedFrameAudit,
  }}, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
