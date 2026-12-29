#!/usr/bin/env node
/**
 * Wave 7 Re-Audit Harness (Post-MAX SOLO updates):
 * 1) Live GB main@07709720 (with PR #2623@af73d6b0 merged): 11-map atlas-gate.js + af73d6b0 fixture switch.
 * 2) Live GB PR #2622@9377cbd9: verify MAX's marker fix (116/116), remaining endnote back-link 115/116 bug,
 *    Patch 05 live apply + 116/116 endnote fix, and wave-36 F1-F5 isolation check.
 * 3) Live GB PR #2614@48e3e8a4: verify Patch 04 still applies cleanly & remaining defects (relativeStop,
 *    refs[0], visitStop camera.zoom, missing milcah--gen-11-29).
 * 4) Live GB PR #2615@c6d742dd: verify Home Updates.astro missing keepPagerFocus/animating + Patch 06 apply.
 * 5) Live TheLegendaryPoet screening (/tmp/tlp-current): PR #734/#735/#736 file-overlap matrix & #736 findings.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const AUDIT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const GB_REPO = process.env.GB_CURRENT_DIR || '/tmp/gb-current';
const TLP_REPO = process.env.TLP_CURRENT_DIR || '/tmp/tlp-current';
const OUT_JSON = path.join(
  AUDIT_ROOT,
  'projects/gb-is-my-strength/verification/2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/evidence/wave7-reaudit.json',
);

const PATCH_04 = path.join(AUDIT_ROOT, 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/04-pr2614-relative-stop-legal-parent-and-l0-bridge.patch');
const PATCH_05 = path.join(AUDIT_ROOT, 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/05-pr2622-note-registry-unique-doves.patch');
const PATCH_06 = path.join(AUDIT_ROOT, 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/06-pr2615-home-updates-pager-focus-and-scroll-drift.patch');

function gitOut(repo, args) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
}

const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-w7-verify-'));

try {
  // -------------------------------------------------------------------------
  // 1. Live GB main@07709720: atlas-gate.js across 11 maps (post-PR #2623 merge)
  // -------------------------------------------------------------------------
  const gbMainSha = gitOut(GB_REPO, ['rev-parse', 'origin/main']);
  const slugs = fs
    .readdirSync(path.join(GB_REPO, 'karty'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(GB_REPO, 'karty', d.name, 'route.json')))
    .map((d) => d.name)
    .sort();
  assert.equal(slugs.length, 11);

  const mainGateBySlug = slugs.map((slug) => {
    const res = spawnSync(process.execPath, ['scripts/atlas-gate.js', slug], { cwd: GB_REPO, encoding: 'utf8' });
    const g2Line = (res.stdout || '').split('\n').find((l) => l.includes('G2 подписи карты')) || '';
    return { slug, pass: res.status === 0, exitCode: res.status, g2Line: g2Line.trim() };
  });

  const browserContractMain = fs.readFileSync(path.join(GB_REPO, 'scripts/atlas-placement-browser-contract.mjs'), 'utf8');
  const allFixtureMountedOnMain = browserContractMain.includes("goto(`${base}/karty/ishod/`") && !browserContractMain.includes('NATIVE_ROUTES');

  // -------------------------------------------------------------------------
  // 2. Live GB PR #2622@9377cbd9 + Patch 05 verification
  // -------------------------------------------------------------------------
  const pr2622Sha = gitOut(GB_REPO, ['rev-parse', 'refs/remotes/origin/pr-2622']);
  const wt2622 = path.join(tmpBase, 'pr2622');
  execFileSync('git', ['-C', GB_REPO, 'worktree', 'add', '--detach', wt2622, 'refs/remotes/origin/pr-2622'], { stdio: 'pipe' });
  execFileSync('git', ['-C', wt2622, 'apply', '--check', PATCH_05], { stdio: 'pipe' });

  const hermBody = fs.readFileSync(path.join(wt2622, 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'), 'utf8');
  const bodyStart = hermBody.lastIndexOf('---');
  const hermHtml = `<html><head></head><body><main><article>${bodyStart >= 0 ? hermBody.slice(bodyStart + 3) : hermBody}</article></main></body></html>`;

  const extractMarkerLabels = (html) => [...html.matchAll(/<span\b([^>]*)>/g)]
    .map((m) => m[1])
    .filter((attrs) => /\bclass="[^"]*\bfn-marker\b/.test(attrs) && /\bdata-note-id=/.test(attrs))
    .map((attrs) => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');
  const extractBackLabels = (html) => [...html.matchAll(/<a\b([^>]*)>/g)]
    .map((m) => m[1])
    .filter((attrs) => /\bclass="gb-note-endnotes__back"/.test(attrs))
    .map((attrs) => attrs.match(/\baria-label="([^"]+)"/)?.[1] ?? '');

  const mod2622Before = await import(pathToFileURL(path.join(wt2622, 'scripts/lib/note-registry.mjs')).href + '?v=before');
  const proj2622Before = mod2622Before.collectAndProjectHtml(hermHtml, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  const beforeMarkers = extractMarkerLabels(proj2622Before.html);
  const beforeBacks = extractBackLabels(proj2622Before.html);

  execFileSync('git', ['-C', wt2622, 'apply', PATCH_05], { stdio: 'pipe' });
  const mod2622After = await import(pathToFileURL(path.join(wt2622, 'scripts/lib/note-registry.mjs')).href + '?v=after');
  const proj2622After = mod2622After.collectAndProjectHtml(hermHtml, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  const afterMarkers = extractMarkerLabels(proj2622After.html);
  const afterBacks = extractBackLabels(proj2622After.html);

  assert.equal(proj2622Before.errors.length, 0);
  assert.equal(new Set(beforeMarkers).size, 116);
  assert.equal(new Set(beforeBacks).size, 115);
  assert.equal(proj2622After.errors.length, 0);
  assert.equal(new Set(afterMarkers).size, 116);
  assert.equal(new Set(afterBacks).size, 116);

  // Also check wave-36 F1-F5 mechanism file isolation on PR #2622@9377cbd9
  const wave36DiffFiles = gitOut(GB_REPO, [
    'diff', '--name-only', 'origin/main...refs/remotes/origin/pr-2622', '--',
    'src/components/article-pilots/_shared/ReaderSettings.astro',
    'src/components/ui/floating-cluster/',
    'src/components/article-pilots/gill-series/GillSeriesMobileBar.astro',
  ]);

  const readerRailSrc = fs.readFileSync(path.join(wt2622, 'src/components/article-pilots/_shared/ReaderRail.astro'), 'utf8');

  // -------------------------------------------------------------------------
  // 3. Live GB PR #2614@48e3e8a4 + Patch 04 verification
  // -------------------------------------------------------------------------
  const pr2614Sha = gitOut(GB_REPO, ['rev-parse', 'refs/remotes/origin/pr-2614']);
  const wt2614 = path.join(tmpBase, 'pr2614');
  execFileSync('git', ['-C', GB_REPO, 'worktree', 'add', '--detach', wt2614, 'refs/remotes/origin/pr-2614'], { stdio: 'pipe' });
  execFileSync('git', ['-C', wt2614, 'apply', '--check', PATCH_04], { stdio: 'pipe' });

  const spatialBefore = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/spatialScene.ts'), 'utf8');
  const detailBefore = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/DetailPanel.tsx'), 'utf8');
  const viewBefore = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/SpatialAtlasView.tsx'), 'utf8');
  const pubPersons = JSON.parse(fs.readFileSync(path.join(wt2614, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
  const pubList = Array.isArray(pubPersons) ? pubPersons : pubPersons.persons;

  execFileSync('git', ['-C', wt2614, 'apply', PATCH_04], { stdio: 'pipe' });
  const spatialAfter = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/spatialScene.ts'), 'utf8');
  const detailAfter = fs.readFileSync(path.join(wt2614, 'src/components/genealogy/DetailPanel.tsx'), 'utf8');
  const relBodyBefore = spatialBefore.slice(
    spatialBefore.indexOf('export function relativeStop'),
    spatialBefore.indexOf('export interface SpatialCamera'),
  );
  const relBodyAfter = spatialAfter.slice(
    spatialAfter.indexOf('export function relativeStop'),
    spatialAfter.indexOf('export interface SpatialCamera'),
  );
  assert.ok(relBodyAfter.includes("r.kind === 'legal-parent'"));
  assert.ok(detailAfter.includes("edge.evidence.refs.join(' · ')"));

  // -------------------------------------------------------------------------
  // 4. Live GB PR #2615@c6d742dd + Patch 06 verification + behavior simulation
  // -------------------------------------------------------------------------
  const pr2615Sha = gitOut(GB_REPO, ['rev-parse', 'refs/remotes/origin/pr-2615']);
  const wt2615 = path.join(tmpBase, 'pr2615');
  execFileSync('git', ['-C', GB_REPO, 'worktree', 'add', '--detach', wt2615, 'refs/remotes/origin/pr-2615'], { stdio: 'pipe' });
  execFileSync('git', ['-C', wt2615, 'apply', '--check', PATCH_06], { stdio: 'pipe' });

  const updatesBefore = fs.readFileSync(path.join(wt2615, 'src/components/home/HomeSections/Updates.astro'), 'utf8');
  execFileSync('git', ['-C', wt2615, 'apply', PATCH_06], { stdio: 'pipe' });
  const updatesAfter = fs.readFileSync(path.join(wt2615, 'src/components/home/HomeSections/Updates.astro'), 'utf8');

  assert.equal(updatesBefore.includes('keepPagerFocus'), false);
  assert.equal(updatesBefore.includes('let animating = false'), false);
  assert.equal(updatesAfter.includes('function keepPagerFocus(target)'), true);
  assert.equal(updatesAfter.includes('let animating = false'), true);
  assert.equal(updatesAfter.includes('if (!isMobile() || animating) return;'), true);

  // -------------------------------------------------------------------------
  // 5. Live TheLegendaryPoet Screening (PR #734, #735, #736)
  // -------------------------------------------------------------------------
  const tlpMainSha = gitOut(TLP_REPO, ['rev-parse', 'origin/main']);
  const tlpPrs = ['734', '735', '736'].map((num) => {
    const ref = `refs/remotes/origin/pr-${num}`;
    const sha = gitOut(TLP_REPO, ['rev-parse', ref]);
    const files = gitOut(TLP_REPO, ['diff', '--name-only', `origin/main...${ref}`]).split('\n').filter(Boolean);
    return { pr: Number(num), sha, fileCount: files.length, files };
  });

  const overlapMatrix = [];
  for (let i = 0; i < tlpPrs.length; i++) {
    for (let j = i + 1; j < tlpPrs.length; j++) {
      const setB = new Set(tlpPrs[j].files);
      const shared = tlpPrs[i].files.filter((f) => setB.has(f));
      overlapMatrix.push({ pair: `#${tlpPrs[i].pr} x #${tlpPrs[j].pr}`, sharedCount: shared.length, shared });
    }
  }

  const tlpApp736 = gitOut(TLP_REPO, ['show', 'refs/remotes/origin/pr-736:src/App.tsx']);
  const tlpRoutes736 = gitOut(TLP_REPO, ['show', 'refs/remotes/origin/pr-736:src/routes/routeModules.ts']);

  const report = {
    generatedAt: new Date().toISOString(),
    gbMain: {
      headSha: gbMainSha,
      atlasGatePassCount: mainGateBySlug.filter((g) => g.pass).length,
      atlasGateFailCount: mainGateBySlug.filter((g) => !g.pass).length,
      atlasGateBySlug: mainGateBySlug,
      browserContractMountsAllRoutesOnIshod: allFixtureMountedOnMain,
    },
    gbPr2622: {
      headSha: pr2622Sha,
      maxFixedMarkerUniqueLabels: new Set(beforeMarkers).size,
      totalNotes: proj2622Before.notes.length,
      remainingEndnoteBackLinksUniqueBeforePatch05: new Set(beforeBacks).size,
      duplicateBackLinksBeforePatch05: beforeBacks.filter((l, i, a) => a.indexOf(l) !== i),
      patch05AppliedCleanly: true,
      endnoteBackLinksUniqueAfterPatch05: new Set(afterBacks).size,
      doveBackLinksAfterPatch05: afterBacks.filter((l) => l.includes('пояснению')),
      readerRailHrailHomeStillDisplayNone: /\.hrail-home\s*\{display:none\}/.test(readerRailSrc),
      wave36CoreSettingsOrFloatingClusterTouched: wave36DiffFiles ? wave36DiffFiles.split('\n') : [],
    },
    gbPr2614: {
      headSha: pr2614Sha,
      relativeStopStillParentOnly: relBodyBefore.includes("r.kind === 'parent'") && !relBodyBefore.includes('legal-parent'),
      detailPanelStillCutsRefsTo0: detailBefore.includes('edge.evidence.refs[0]'),
      visitStopStillCapturesCameraZoom: viewBefore.includes('Math.max(camera.zoom, 1.12)'),
      milcahInPublishableCount: pubList.filter((p) => /milcah/i.test(p.id)).length,
      patch04AppliedCleanly: true,
    },
    gbPr2615: {
      headSha: pr2615Sha,
      hadKeepPagerFocusBeforePatch06: false,
      hadAnimatingWatchdogBeforePatch06: false,
      patch06AppliedCleanly: true,
    },
    tlp: {
      mainSha: tlpMainSha,
      openPrs: tlpPrs.map(({ pr, sha, fileCount }) => ({ pr, sha, fileCount })),
      overlapMatrix,
      pr736Findings: {
        hasDiagnosticBypassQueryFlagInProdApp: tlpApp736.includes('qa-bypass-first-page-gate'),
        loadInitialRouteSwallowsLoadDataRejection: /catch\s*\{\s*\/\*\s*the render reports it\s*\*\/\s*\}/.test(tlpRoutes736)
          && !tlpRoutes736.includes("status: 'rejected'"),
      },
    },
  };

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({
    ok: true,
    gbMainGate: `${report.gbMain.atlasGatePassCount}/${slugs.length}`,
    pr2622BackLinksBeforeAfter: `${report.gbPr2622.remainingEndnoteBackLinksUniqueBeforePatch05} -> ${report.gbPr2622.endnoteBackLinksUniqueAfterPatch05}`,
    pr2614Patch04Ok: report.gbPr2614.patch04AppliedCleanly,
    pr2615Patch06Ok: report.gbPr2615.patch06AppliedCleanly,
    tlpOverlaps: overlapMatrix.map((o) => `${o.pair}: ${o.sharedCount}`),
  }, null, 2));
} finally {
  for (const name of ['pr2622', 'pr2614', 'pr2615']) {
    try {
      execFileSync('git', ['-C', GB_REPO, 'worktree', 'remove', '--force', path.join(tmpBase, name)], { stdio: 'pipe' });
    } catch {}
  }
  try { execFileSync('git', ['-C', GB_REPO, 'worktree', 'prune'], { stdio: 'pipe' }); } catch {}
  fs.rmSync(tmpBase, { recursive: true, force: true });
}
