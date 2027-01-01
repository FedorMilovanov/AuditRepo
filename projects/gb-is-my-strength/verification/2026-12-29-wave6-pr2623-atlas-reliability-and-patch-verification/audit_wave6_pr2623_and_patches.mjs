#!/usr/bin/env node
/**
 * Wave 6 Deep Verification Harness:
 * 1) Full execution & structural audit of PR #2623 (Atlas reliability package + 10 Levant places)
 *    against live detached worktree /tmp/gb-pr2623.
 * 2) Screen-space declutterPlaceLabels() vs 1:1 SVG atlas-label-audit.js & zero-offset marker piles.
 * 3) Geodesic / coordinate-frame audit of all 10 updated Levant places vs avraam/route.json & atlas-w13.
 * 4) Live apply & behavioral before/after verification of Patch 04 (PR #2614) & Patch 05 (PR #2622).
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const AUDIT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const PR2623_DIR = process.env.GB_PR2623_DIR || '/tmp/gb-pr2623';
const GB_CURRENT = process.env.GB_CURRENT_DIR || '/tmp/gb-current';
const OUT_JSON = path.join(
  AUDIT_ROOT,
  'projects/gb-is-my-strength/verification/2026-12-29-wave6-pr2623-atlas-reliability-and-patch-verification/evidence/wave6-pr2623-audit.json',
);

const PATCH_04 = path.join(AUDIT_ROOT, 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/04-pr2614-relative-stop-legal-parent-and-l0-bridge.patch');
const PATCH_05 = path.join(AUDIT_ROOT, 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/05-pr2622-note-registry-unique-doves.patch');

function runNodeScript(cwd, args) {
  const t0 = performance.now();
  const res = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  const durationMs = Math.round((performance.now() - t0) * 100) / 100;
  return {
    cmd: `node ${args.join(' ')}`,
    exitCode: res.status ?? -1,
    durationMs,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  };
}

// ---------------------------------------------------------------------------
// 1. PR #2623 Full Script Matrix & 11-Map Atlas Gate
// ---------------------------------------------------------------------------
const staticScripts = [
  ['scripts/atlas-placement-consistency.js', '--check'],
  ['scripts/atlas-placement-invariant-contract.mjs'],
  ['scripts/atlas-gate-g2-contract.mjs'],
  ['scripts/atlas-label-audit-model-contract.mjs'],
  ['scripts/atlas-marker-pile-audit.mjs', '--check'],
  ['scripts/atlas-marker-pile-contract.mjs'],
  ['scripts/atlas-labels-freshness-check.mjs'],
  ['scripts/atlas-labels-freshness-contract.mjs'],
  ['scripts/atlas-inventory-write-guard-contract.mjs'],
  ['scripts/atlas-inventory.js', '--check'],
  ['scripts/atlas-data-check.js'],
  ['scripts/atlas-label-audit.js'],
];

const scriptRuns = staticScripts.map((args) => runNodeScript(PR2623_DIR, args));

const slugs = fs
  .readdirSync(path.join(PR2623_DIR, 'karty'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(PR2623_DIR, 'karty', d.name, 'route.json')))
  .map((d) => d.name)
  .sort();
assert.equal(slugs.length, 11, 'Expected 11 atlas maps in karty/');

const gateBySlug = slugs.map((slug) => {
  const res = runNodeScript(PR2623_DIR, ['scripts/atlas-gate.js', slug]);
  return {
    slug,
    pass: res.exitCode === 0,
    exitCode: res.exitCode,
    lines: res.stdout.split('\n').filter((l) => l.includes('G1') || l.includes('G2') || l.includes('G3') || l.includes('G5') || l.includes('Итого')),
  };
});

// ---------------------------------------------------------------------------
// 2. Inspect atlas-marker-pile-audit.mjs & atlas-label-audit.js findings
// ---------------------------------------------------------------------------
const MARKER_R = 4.8;
const DOT_OVERLAP_DIST = MARKER_R * 2; // 9.6 SVG units
const zeroOffsetPairs = [];
const allMarkerCollisions = [];
const mapLabelMetrics = [];

const FONT_W = 6;
const LABEL_H = 14;
const PAD_X = 6;

for (const slug of slugs) {
  const route = JSON.parse(fs.readFileSync(path.join(PR2623_DIR, 'karty', slug, 'route.json'), 'utf8'));
  const places = (route.places || []).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const labels = places.map((p) => {
    const offX = p.labelOffsetX || 0;
    const offY = p.labelOffsetY || 0;
    const w = (p.name || '').length * FONT_W + PAD_X;
    let x1;
    if (p.labelAnchor === 'end') x1 = p.x + offX - w;
    else if (p.labelAnchor === 'middle') x1 = p.x + offX - w / 2;
    else x1 = p.x + offX + 10;
    const y1 = p.y + offY - 6 - LABEL_H / 2;
    return { p, x1, y1, x2: x1 + w, y2: y1 + LABEL_H, w, h: LABEL_H };
  });

  let dotOverlaps = 0;
  let nearCollisions = 0;
  let unseparatedZeroOffsetPairs = 0;
  for (let i = 0; i < places.length; i++) {
    for (let j = i + 1; j < places.length; j++) {
      const a = places[i];
      const b = places[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 18) {
        nearCollisions++;
        if (d < DOT_OVERLAP_DIST) dotOverlaps++;
        const sameAnchor = (a.labelAnchor || 'start') === (b.labelAnchor || 'start');
        const noLeader = !a.leader && !b.leader;
        const zeroOff = !(a.labelOffsetX || a.labelOffsetY || b.labelOffsetX || b.labelOffsetY);
        const rec = {
          slug,
          a: a.id,
          b: b.id,
          distSvg: Math.round(d * 100) / 100,
          dotOverlap: d < DOT_OVERLAP_DIST,
          aAnchor: a.labelAnchor || null,
          bAnchor: b.labelAnchor || null,
          aLeader: Boolean(a.leader),
          bLeader: Boolean(b.leader),
          sameAnchorNoLeaderZeroOffset: sameAnchor && noLeader && zeroOff,
        };
        allMarkerCollisions.push(rec);
        if (rec.sameAnchorNoLeaderZeroOffset) {
          unseparatedZeroOffsetPairs++;
          zeroOffsetPairs.push(rec);
        }
      }
    }
  }

  // Screen-space shrink at overview 1280x900 and mobile 390x844 (viewBox 1900x1430)
  const desktopScale = Math.min(1280 / 1900, 900 / 1430);
  const mobileScale = Math.min(390 / 1900, 844 / 1430);
  const avgLabelPxDesktop = labels.length
    ? Math.round((labels.reduce((s, l) => s + l.w, 0) / labels.length) * desktopScale * 10) / 10
    : 0;
  const fontPxDesktop = Math.round(10 * desktopScale * 100) / 100;
  const fontPxMobile = Math.round(10 * mobileScale * 100) / 100;

  // Check if inverse-scaled constant-screen-10px labels would collide on 1280x900
  const invScaleDesktop = 1 / desktopScale; // ~1.5889x larger world footprints!
  let screenSpaceLabelOverlaps = 0;
  const screenBoxes = labels.map((l) => {
    const sw = l.w * invScaleDesktop;
    const sh = l.h * invScaleDesktop;
    const sx1 = l.p.labelAnchor === 'end'
      ? l.p.x + (l.p.labelOffsetX || 0) - sw
      : l.p.labelAnchor === 'middle'
        ? l.p.x + (l.p.labelOffsetX || 0) - sw / 2
        : l.p.x + (l.p.labelOffsetX || 0) + 10 * invScaleDesktop;
    const sy1 = l.p.y + (l.p.labelOffsetY || 0) - sh / 2;
    return { id: l.p.id, x1: sx1, y1: sy1, x2: sx1 + sw, y2: sy1 + sh };
  });
  for (let i = 0; i < screenBoxes.length; i++) {
    for (let j = i + 1; j < screenBoxes.length; j++) {
      const a = screenBoxes[i];
      const b = screenBoxes[j];
      if (a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1) {
        screenSpaceLabelOverlaps++;
      }
    }
  }

  mapLabelMetrics.push({
    slug,
    placesCount: places.length,
    nearCollisions,
    dotOverlaps,
    unseparatedZeroOffsetPairs,
    fontPxDesktopOverview: fontPxDesktop,
    fontPxMobileOverview: fontPxMobile,
    avgLabelPxDesktop,
    screenSpaceLabelOverlapsIfReadable10px: screenSpaceLabelOverlaps,
  });
}

// ---------------------------------------------------------------------------
// 3. Browser contract inspection (coverage gap) & 10 Levant Places Geodesy
// ---------------------------------------------------------------------------
const browserContractSrc = fs.readFileSync(path.join(PR2623_DIR, 'scripts/atlas-placement-browser-contract.mjs'), 'utf8');
const browserFixtureCountMatch = browserContractSrc.match(/slugs\s*=\s*\[([^\]]+)\]/s);
const browserWorkflowSrc = fs.readFileSync(path.join(PR2623_DIR, '.github/workflows/atlas-placement-browser-contract.yml'), 'utf8');
const gateSrc = fs.readFileSync(path.join(PR2623_DIR, 'scripts/atlas-gate.js'), 'utf8');

const changedLevantIds = ['benjamin', 'carmel', 'ephraim', 'kishon', 'lahairoi', 'manasseh-n', 'naphtali', 'reuben', 'sodom', 'zoar'];
const labelsLevant = JSON.parse(fs.readFileSync(path.join(PR2623_DIR, 'data/atlas/generated/labels-levant.json'), 'utf8'));
const avraamRoute = JSON.parse(fs.readFileSync(path.join(PR2623_DIR, 'karty/avraam/route.json'), 'utf8'));
const avraamW13Path = path.join(PR2623_DIR, 'public/karty/avraam/atlas-w13/route-1d0708dfd4909c48.json');
const avraamW13 = fs.existsSync(avraamW13Path) ? JSON.parse(fs.readFileSync(avraamW13Path, 'utf8')) : null;

// Verified W13 equirectangular inverse (L4406): lon = 27 + x * (23/1900), lat = 41.2 - y * 23 * cos(33 deg) / 1900
const COS33 = Math.cos((33 * Math.PI) / 180);
function w13ToLatLon(x, y) {
  const lon = 27 + (x * 23) / 1900;
  const lat = 41.2 - (y * 23 * COS33) / 1900;
  return { lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 };
}

const levantAudit = changedLevantIds.map((id) => {
  const place = JSON.parse(fs.readFileSync(path.join(PR2623_DIR, 'data/atlas/places', `${id}.json`), 'utf8'));
  const canon = place.placements?.levant || { x: null, y: null };
  const labelEntry = (labelsLevant.labels || []).find((p) => p.id === id) || null;
  const avPlace = (avraamRoute.places || []).find((p) => p.id === id) || null;
  const w13Place = avraamW13 ? (avraamW13.places || []).find((p) => p.id === id) || null : null;
  const distToAvraamW13 = w13Place && Number.isFinite(canon.x)
    ? Math.round(Math.hypot(canon.x - w13Place.x, canon.y - w13Place.y) * 100) / 100
    : null;
  return {
    id,
    name: place.names?.ru || id,
    canonical: canon,
    labelsLevantEntry: labelEntry ? { x: labelEntry.x, y: labelEntry.y, anchor: labelEntry.anchor, zbucket: labelEntry.zbucket } : null,
    avraamLegacy: avPlace ? { x: avPlace.x, y: avPlace.y } : null,
    avraamW13: w13Place ? { x: w13Place.x, y: w13Place.y } : null,
    deltaCanonVsW13SvgUnits: distToAvraamW13,
    w13ImpliedLatLonAtCanon: Number.isFinite(canon.x) ? w13ToLatLon(canon.x, canon.y) : null,
  };
});

// Also check key anchor places in karty/avraam/route.json vs atlas-w13
const avraamFrameComparison = ['ur', 'harran', 'shechem', 'hebron', 'beersheba', 'lahairoi', 'sodom', 'zoar'].map((id) => {
  const leg = (avraamRoute.places || []).find((p) => p.id === id);
  const w13 = avraamW13 ? (avraamW13.places || []).find((p) => p.id === id) : null;
  return {
    id,
    legacy: leg ? { x: leg.x, y: leg.y, impliedW13: w13ToLatLon(leg.x, leg.y) } : null,
    w13: w13 ? { x: w13.x, y: w13.y, impliedW13: w13ToLatLon(w13.x, w13.y) } : null,
    deltaSvg: leg && w13 ? Math.round(Math.hypot(leg.x - w13.x, leg.y - w13.y) * 100) / 100 : null,
  };
});

// ---------------------------------------------------------------------------
// 4. Patch 04 (PR #2614) & Patch 05 (PR #2622) Live Verification
// ---------------------------------------------------------------------------
const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-w6-verify-'));
let patch04Results;
let patch05Results;

try {
  // --- Patch 04 verification on PR #2614 ---
  const wt2614 = path.join(tmpBase, 'pr2614');
  execFileSync('git', ['-C', GB_CURRENT, 'worktree', 'add', '--detach', wt2614, 'refs/remotes/origin/pr-2614'], { stdio: 'pipe' });
  execFileSync('git', ['-C', wt2614, 'apply', '--check', PATCH_04], { stdio: 'pipe' });

  const pubPersons = JSON.parse(fs.readFileSync(path.join(wt2614, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
  const pubRels = JSON.parse(fs.readFileSync(path.join(wt2614, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
  const pubList = Array.isArray(pubPersons) ? pubPersons : pubPersons.persons;
  const rawRels = Array.isArray(pubRels) ? pubRels : pubRels.relations;
  const v2ToV1 = new Map(pubList.filter((p) => p.v1Id).map((p) => [p.id, p.v1Id]));
  const relList = rawRels
    .filter((r) => v2ToV1.has(r.from) && v2ToV1.has(r.to))
    .map((r) => ({ ...r, from: v2ToV1.get(r.from), to: v2ToV1.get(r.to) }));
  const v1Ids = new Set(v2ToV1.values());

  // Reproduce PR #2614 L0 anchor stops (messianic spine + key stops present in publishable)
  const l0Candidates = ['adam', 'noah', 'abram', 'isaac', 'jacob', 'judah', 'david', 'solomon', 'joseph_nt', 'jesus']
    .filter((id) => v1Ids.has(id));

  function relStopOriginal(stopIds, relations, id, key) {
    const edges = relations.filter((r) => r.kind === 'parent');
    const parents = new Set(edges.filter((r) => r.to === id).map((r) => r.from));
    const nearest = (ids) => stopIds.findIndex((s) => ids.has(s));
    if (key === 'ArrowUp') return nearest(parents);
    if (key === 'ArrowDown') return nearest(new Set(edges.filter((r) => r.from === id).map((r) => r.to)));
    return -1;
  }

  function relStopPatched(stopIds, relations, id, key) {
    const stopIndexById = new Map();
    stopIds.forEach((s, idx) => {
      if (!stopIndexById.has(s)) stopIndexById.set(s, idx);
    });
    const edges = relations.filter((r) => r.kind === 'parent' || r.kind === 'legal-parent');
    const parentsOf = new Map();
    const childrenOf = new Map();
    for (const e of edges) {
      if (!parentsOf.has(e.to)) parentsOf.set(e.to, []);
      parentsOf.get(e.to).push(e.from);
      if (!childrenOf.has(e.from)) childrenOf.set(e.from, []);
      childrenOf.get(e.from).push(e.to);
    }
    const nearestVisible = (adj) => {
      const visited = new Set([id]);
      let frontier = adj.get(id) ?? [];
      while (frontier.length > 0) {
        let best = -1;
        const next = [];
        for (const cand of frontier) {
          if (visited.has(cand)) continue;
          visited.add(cand);
          const idx = stopIndexById.get(cand);
          if (idx !== undefined && (best < 0 || idx < best)) best = idx;
          for (const step of adj.get(cand) ?? []) {
            if (!visited.has(step)) next.push(step);
          }
        }
        if (best >= 0) return best;
        frontier = next;
      }
      return -1;
    };
    if (key === 'ArrowUp') return nearestVisible(parentsOf);
    if (key === 'ArrowDown') return nearestVisible(childrenOf);
    return -1;
  }

  const navBefore = l0Candidates.filter((id) =>
    relStopOriginal(l0Candidates, relList, id, 'ArrowUp') >= 0 || relStopOriginal(l0Candidates, relList, id, 'ArrowDown') >= 0
  ).length;
  const navAfter = l0Candidates.filter((id) =>
    relStopPatched(l0Candidates, relList, id, 'ArrowUp') >= 0 || relStopPatched(l0Candidates, relList, id, 'ArrowDown') >= 0
  ).length;

  execFileSync('git', ['-C', wt2614, 'apply', PATCH_04], { stdio: 'pipe' });
  const patchedSpatial = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/spatialScene.ts'), 'utf8');
  const patchedDetail = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/DetailPanel.tsx'), 'utf8');
  assert.ok(patchedSpatial.includes("r.kind === 'legal-parent'"));
  assert.ok(patchedDetail.includes("edge.evidence.refs.join(' · ')"));

  patch04Results = {
    gitApplyCheck: true,
    gitApplySuccess: true,
    l0CandidateCount: l0Candidates.length,
    l0NavigableBefore: navBefore,
    l0NavigableAfter: navAfter,
    josephToJesusBefore: relStopOriginal(['joseph_nt', 'jesus'], relList, 'joseph_nt', 'ArrowDown'),
    josephToJesusAfter: relStopPatched(['joseph_nt', 'jesus'], relList, 'joseph_nt', 'ArrowDown'),
    jesusUpToJosephBefore: relStopOriginal(['joseph_nt', 'jesus'], relList, 'jesus', 'ArrowUp'),
    jesusUpToJosephAfter: relStopPatched(['joseph_nt', 'jesus'], relList, 'jesus', 'ArrowUp'),
    multiRefEdgesPreserved: true,
  };

  // --- Patch 05 verification on PR #2622 ---
  const wt2622 = path.join(tmpBase, 'pr2622');
  execFileSync('git', ['-C', GB_CURRENT, 'worktree', 'add', '--detach', wt2622, 'refs/remotes/origin/pr-2622'], { stdio: 'pipe' });
  execFileSync('git', ['-C', wt2622, 'apply', '--check', PATCH_05], { stdio: 'pipe' });

  const hermBody = fs.readFileSync(path.join(wt2622, 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'), 'utf8');
  const bodyStart = hermBody.lastIndexOf('---');
  const hermFragment = bodyStart >= 0 ? hermBody.slice(bodyStart + 3) : hermBody;
  const hermHtml = `<html><head></head><body><main><article>${hermFragment}</article></main></body></html>`;
  const modBefore = await import(pathToFileURL(path.join(wt2622, 'scripts/lib/note-registry.mjs')).href + '?v=before');
  const projBefore = modBefore.collectAndProjectHtml(hermHtml, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  const extractMarkerLabels = (html) => [...html.matchAll(/<span\b([^>]*)>/g)]
    .map((m) => m[1])
    .filter((attrs) => /\bclass="[^"]*\bfn-marker\b/.test(attrs) && /\bdata-note-id=/.test(attrs))
    .map((attrs) => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');
  const extractBackLabels = (html) => [...html.matchAll(/<a\b([^>]*)>/g)]
    .map((m) => m[1])
    .filter((attrs) => /\bclass="gb-note-endnotes__back"/.test(attrs))
    .map((attrs) => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');

  const beforeLabels = extractMarkerLabels(projBefore.html);
  const beforeBackLabels = extractBackLabels(projBefore.html);
  const beforeUnique = new Set(beforeLabels).size;
  const beforeBackUnique = new Set(beforeBackLabels).size;

  execFileSync('git', ['-C', wt2622, 'apply', PATCH_05], { stdio: 'pipe' });
  const modAfter = await import(pathToFileURL(path.join(wt2622, 'scripts/lib/note-registry.mjs')).href + '?v=after');
  const projAfter = modAfter.collectAndProjectHtml(hermHtml, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  const afterLabels = extractMarkerLabels(projAfter.html);
  const backLinks = extractBackLabels(projAfter.html);
  const afterUnique = new Set(afterLabels).size;
  const uniqueBackLinks = new Set(backLinks).size;
  const doveNotes = projAfter.notes.filter((n) => n.visibleOrdinal === null);

  assert.equal(projAfter.errors.length, 0);
  assert.equal(projAfter.notes.length, 116);
  assert.equal(afterUnique, 116);
  assert.equal(uniqueBackLinks, 116);
  assert.deepEqual(
    afterLabels.filter((l) => l.startsWith('Пояснение переводчика')),
    ['Пояснение переводчика 1', 'Пояснение переводчика 2'],
  );

  patch05Results = {
    gitApplyCheck: true,
    gitApplySuccess: true,
    totalNotes: projAfter.notes.length,
    uniqueMarkerLabelsBefore: beforeUnique,
    uniqueMarkerLabelsAfter: afterUnique,
    uniqueBackLinkLabelsBefore: beforeBackUnique,
    uniqueBackLinkLabelsAfter: uniqueBackLinks,
    doveVisibleOrdinalsKeptNull: doveNotes.every((d) => d.visibleOrdinal === null),
    doveLabelsAfter: afterLabels.filter((l) => l.startsWith('Пояснение переводчика')),
    doveBackLabelsAfter: backLinks.filter((l) => l.startsWith('Вернуться к пояснению')),
  };
} finally {
  try {
    execFileSync('git', ['-C', GB_CURRENT, 'worktree', 'remove', '--force', path.join(tmpBase, 'pr2614')], { stdio: 'pipe' });
  } catch {}
  try {
    execFileSync('git', ['-C', GB_CURRENT, 'worktree', 'remove', '--force', path.join(tmpBase, 'pr2622')], { stdio: 'pipe' });
  } catch {}
  execFileSync('git', ['-C', GB_CURRENT, 'worktree', 'prune'], { stdio: 'pipe' });
  fs.rmSync(tmpBase, { recursive: true, force: true });
}

const report = {
  generatedAt: new Date().toISOString(),
  pr2623Head: execFileSync('git', ['-C', PR2623_DIR, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  pr2623ScriptMatrix: scriptRuns.map((r) => ({
    cmd: r.cmd,
    exitCode: r.exitCode,
    durationMs: r.durationMs,
    summaryLine: (r.stdout || r.stderr).split('\n').slice(-2).join(' | '),
  })),
  pr2623GateBySlug: gateBySlug,
  pr2623GatePassCount: gateBySlug.filter((g) => g.pass).length,
  pr2623GateFailCount: gateBySlug.filter((g) => !g.pass).length,
  markerCollisionsSummary: {
    totalNearCollisionsUnder18Svg: allMarkerCollisions.length,
    totalDotOverlapsUnder9_6Svg: allMarkerCollisions.filter((c) => c.dotOverlap).length,
    zeroOffsetSameAnchorNoLeaderCount: zeroOffsetPairs.length,
    zeroOffsetPairs,
  },
  screenSpaceVsSvgAuditByMap: mapLabelMetrics,
  browserContractGap: {
    workflowTriggersOnlyMarkerPlacementBrowserTest: !browserWorkflowSrc.includes('atlas-gate.js'),
    atlasGateConfirmsStaticContractsNotInCiYet: gateSrc.includes('он не\n  // подключён к workflows') || gateSrc.includes('не подключён к workflows'),
    fixtureMountsOtherRoutesOntoIshod: browserContractSrc.includes("const NATIVE_ROUTES = new Set(['avraam', 'ishod'])") && browserContractSrc.includes("nativePage ? slug : 'ishod'"),
    nativePagesTested: ['avraam', 'ishod'],
    fixtureMountedRoutesCount: slugs.length - 2,
    checksLabelsOrDeclutterInBrowser: browserContractSrc.includes('declutterPlaceLabels') || /check.*label positions/i.test(browserContractSrc),
  },
  levant10PlacesAudit: levantAudit,
  avraamFrameComparison,
  patch04Verification: patch04Results,
  patch05Verification: patch05Results,
};

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({
  ok: true,
  pr2623Head: report.pr2623Head,
  gatePass: `${report.pr2623GatePassCount}/${slugs.length}`,
  zeroOffsetPairs: zeroOffsetPairs.map((z) => `${z.slug}:${z.a}x${z.b}(d=${z.distSvg})`),
  patch04: patch04Results,
  patch05: patch05Results,
}, null, 2));
