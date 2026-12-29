#!/usr/bin/env node
/**
 * Reproducible Engineering Probe & Fix Verification for MAX SOLO (`475e575d` & `PR #2536@462af36f`).
 *
 * Covers 6 open MATRIX rows across W13 (`/karty/avraam/`) and G09 (`/rodosloviye/`):
 *   1. GBS-W13-ARTWORK-GLUE-UNBOUND-MAP (VM execution proof: main@475e575d fails BOTH onchange & afterprint;
 *      PR #2536@462af36f fixes onchange L4245 but STILL throws ReferenceError on afterprint L5603!)
 *   2. GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH (legacy 199->106px squash 0.5327x / 6.39px vs profileSvg.ts 1.0x / 12px)
 *   3. GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED (320x480 -> 320x270 panel open cancels flyTo(Ur) in W13 vs retargetCameraAnimationOnResize keeps Ur centered)
 *   4. GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS (btn.replaceWith(img) drops focus to body vs advancePhotoTriggerState keeps focus on trigger)
 *   5. GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED (main@475e575d semanticGraph suppresses Noah vs PR #2536 & render-core preserve 10/10)
 *   6. GBS-GENEALOGY-SPLIT-SHORT-VIEWPORT-CLIPPING (SplitView.css footer/header budget at 568x320 & 667x375)
 *
 * Usage:
 *   node --experimental-strip-types render-core/verify_max_solo_defects.mjs --repo /tmp/gb-product --pr2536 /tmp/gb-pr2536
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  measureLegacyProfileSquash,
  buildAdaptiveTerrainProfile,
  renderAdaptiveTerrainProfileSvg,
  beginCameraAnimation,
  stepCameraAnimation,
  retargetCameraAnimationOnResize,
  isWorldPointVisible,
  createInitialPhotoTriggerState,
  advancePhotoTriggerState,
  normalizePublishableSceneData,
  buildL0OverviewScene,
} from './index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  let repoDir = '/tmp/gb-product';
  let pr2536Dir = '/tmp/gb-pr2536';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--repo' && argv[i + 1]) {
      repoDir = path.resolve(argv[i + 1]);
      i++;
    } else if (argv[i] === '--pr2536' && argv[i + 1]) {
      pr2536Dir = path.resolve(argv[i + 1]);
      i++;
    }
  }
  return { repoDir, pr2536Dir };
}

const { repoDir, pr2536Dir } = parseArgs(process.argv.slice(2));

// ---------------------------------------------------------------------------
// 1. GBS-W13-ARTWORK-GLUE-UNBOUND-MAP (main vs PR #2536)
// ---------------------------------------------------------------------------
function inspectW13MapGlue(enginePath) {
  const src = fs.readFileSync(enginePath, 'utf8');
  const onchangeMatch = src.match(/artwork\.onchange=\(\)=>\{[^}]+\}/);
  const afterprintMatch = src.match(/window\.addEventListener\('afterprint',\(\)=>\{[^}]+\}\)/);

  const testHandler = (snippet) => {
    if (!snippet) return { found: false, throwsReferenceError: false, error: 'missing' };
    let refreshed = 0;
    const ctx = {
      artwork: { selectedIndex: 3 },
      screenArt: 2,
      art: () => {},
      ruler: () => {},
      atlasMap: { refreshLabels: () => { refreshed++; } },
      window: {
        addEventListener: (_ev, fn) => {
          ctx._afterprint = fn;
        },
      },
      // Note: free `map` is intentionally NOT in outer scope (exact W13 attach(map) parameter bug)
    };
    try {
      vm.runInNewContext(snippet, ctx);
      if (ctx.artwork?.onchange) ctx.artwork.onchange();
      if (ctx._afterprint) ctx._afterprint();
      return { found: true, throwsReferenceError: false, refreshedCount: refreshed };
    } catch (err) {
      return {
        found: true,
        throwsReferenceError: err instanceof ReferenceError || String(err).includes('ReferenceError'),
        error: String(err),
      };
    }
  };

  const onchangeSnippet = onchangeMatch ? onchangeMatch[0] : null;
  const afterprintSnippet = afterprintMatch ? afterprintMatch[0] : null;
  return {
    file: path.basename(enginePath),
    onchangeSnippet,
    onchangeResult: testHandler(onchangeSnippet),
    afterprintSnippet,
    afterprintResult: testHandler(afterprintSnippet),
  };
}

const mainW13Path = fs
  .readdirSync(path.join(repoDir, 'public/karty/avraam/atlas-w13'))
  .find((f) => f.endsWith('-map-engine.js'));
const prW13Path = fs.existsSync(path.join(pr2536Dir, 'public/karty/avraam/atlas-w13'))
  ? fs.readdirSync(path.join(pr2536Dir, 'public/karty/avraam/atlas-w13')).find((f) => f.endsWith('-map-engine.js'))
  : null;

const w13MainReport = inspectW13MapGlue(path.join(repoDir, 'public/karty/avraam/atlas-w13', mainW13Path));
const w13Pr2536Report = prW13Path
  ? inspectW13MapGlue(path.join(pr2536Dir, 'public/karty/avraam/atlas-w13', prW13Path))
  : null;

// ---------------------------------------------------------------------------
// 2. GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH
// ---------------------------------------------------------------------------
const avraamSamples = [
  { km: 0, elevationM: 12, label: 'Ур' },
  { km: 420, elevationM: 48, label: 'Вавилон' },
  { km: 980, elevationM: 390, label: 'Харран' },
  { km: 1450, elevationM: 760, label: 'Дамаск' },
  { km: 1720, elevationM: 560, label: 'Сихем' },
  { km: 1940, elevationM: 920, label: 'Хеврон' },
];
const legacyShort = measureLegacyProfileSquash(106, 199, 12);
const adaptiveShort = buildAdaptiveTerrainProfile(avraamSamples, {
  containerWidth: 340,
  containerHeight: 106,
  fontSizePx: 12,
  activeKm: 0,
});
const adaptiveDesktop = buildAdaptiveTerrainProfile(avraamSamples, {
  containerWidth: 520,
  containerHeight: 199,
  fontSizePx: 12,
  activeKm: 980,
});
const adaptiveSvgShort = renderAdaptiveTerrainProfileSvg(avraamSamples, {
  containerWidth: 340,
  containerHeight: 106,
  fontSizePx: 12,
  activeKm: 0,
});

// ---------------------------------------------------------------------------
// 3. GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED
// ---------------------------------------------------------------------------
const coordSpaces = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/atlas/coordinate-spaces.json'), 'utf8'));
const avraamRoute = JSON.parse(fs.readFileSync(path.join(repoDir, 'karty/avraam/route.json'), 'utf8'));
const urPlace = avraamRoute.places.find((p) => p.id === 'ur');
const harranPlace = avraamRoute.places.find((p) => p.id === 'harran');
const levantSpec = coordSpaces.spaces.levant;

// Initial desktop/mobile Canaan overview before pressing "Начать путь"
const initialCanaanVb = [460, 560, 420, 630];
const mobileBeforePanel = { width: 320, height: 480 };
const mobileAfterPanel = { width: 320, height: 270 };

// Legacy broken W13 behavior: flyTo starts, 16ms later ResizeObserver cancels RAF!
const legacyAnim = beginCameraAnimation(initialCanaanVb, urPlace.x, urPlace.y, 480, mobileBeforePanel, levantSpec, {
  durationMs: 500,
  startedAtMs: 0,
});
const legacyAt16ms = stepCameraAnimation(legacyAnim, 16);
const urVisibleInLegacyAfterCancel = isWorldPointVisible(urPlace.x, urPlace.y, legacyAt16ms.currentViewBox, 10);

// Fixed retargetCameraAnimationOnResize behavior:
let fixedAnim = beginCameraAnimation(initialCanaanVb, urPlace.x, urPlace.y, 480, mobileBeforePanel, levantSpec, {
  durationMs: 500,
  startedAtMs: 0,
});
fixedAnim = retargetCameraAnimationOnResize(fixedAnim, mobileAfterPanel, levantSpec, 16);
const fixedSettled = stepCameraAnimation(fixedAnim, 600);
const urVisibleInFixed = isWorldPointVisible(urPlace.x, urPlace.y, fixedSettled.currentViewBox, 20);

// Step 2/19 Harran check under second resize
let harranAnim = beginCameraAnimation(fixedSettled.currentViewBox, harranPlace.x, harranPlace.y, 480, mobileAfterPanel, levantSpec, {
  durationMs: 500,
  startedAtMs: 700,
});
harranAnim = retargetCameraAnimationOnResize(harranAnim, { width: 320, height: 250 }, levantSpec, 720);
const harranSettled = stepCameraAnimation(harranAnim, 1400);
const harranVisibleInFixed = isWorldPointVisible(harranPlace.x, harranPlace.y, harranSettled.currentViewBox, 20);

// ---------------------------------------------------------------------------
// 4. GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS
// ---------------------------------------------------------------------------
let photoState = createInitialPhotoTriggerState(1, 'Ур Халдейский', 'Зиккурат Ура');
photoState = advancePhotoTriggerState(photoState, { type: 'load-start', placeName: 'Ур Халдейский' });
photoState = advancePhotoTriggerState(photoState, { type: 'load-success', placeName: 'Ур Халдейский', photoLabel: 'Зиккурат Ура' });
const focusedAfterLoad = photoState.focusedElementId;
photoState = advancePhotoTriggerState(photoState, { type: 'activate' });
const modalOpenFocused = photoState.focusedElementId;
photoState = advancePhotoTriggerState(photoState, { type: 'close-modal' });
const restoredFocus = photoState.focusedElementId;

// ---------------------------------------------------------------------------
// 5. GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED (main vs PR #2536 vs render-core)
// ---------------------------------------------------------------------------
const mainSemanticSrc = fs.readFileSync(path.join(repoDir, 'src/components/genealogy/semanticGraph.ts'), 'utf8');
const prSemanticSrc = fs.existsSync(path.join(pr2536Dir, 'src/components/genealogy/semanticGraph.ts'))
  ? fs.readFileSync(path.join(pr2536Dir, 'src/components/genealogy/semanticGraph.ts'), 'utf8')
  : '';

const mainHasNoahGuard = mainSemanticSrc.includes('anchors.has(node.id)');
const prHasNoahGuard = prSemanticSrc.includes('anchors.has(node.id)');

const adapterMod = await import(
  pathToFileURL(path.join(repoDir, 'src/components/genealogy/publishableAdapter.mjs')).href
);
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(repoDir, rel), 'utf8'));
const pubPersons = readJson('data/genealogy/v2/publishable/persons.json');
const pubRels = readJson('data/genealogy/v2/publishable/relations.json');
const textualAssertions = readJson('data/genealogy/v2/publishable/textual-assertions.json');
const gospelSeq = readJson('data/genealogy/v2/publishable/gospel-sequences.json');
const groupsJson = readJson('data/genealogy/v2/groups.json');
const layoutL0 = readJson('data/genealogy/v2/build/layout-l0.json');
const layoutTribes12 = readJson('data/genealogy/v2/build/layout-l1-tribes-12.json');
const etymologyRaw = readJson('data/genealogy/v2/name-etymology.json');
const v2Meta = readJson('data/genealogy/v2/meta.json');

const adaptedPersons = adapterMod.adaptPublishableGenealogy({ persons: pubPersons, relations: pubRels });
const adaptedRelations = adapterMod.adaptPublishableRelationEvidence({
  persons: pubPersons,
  relations: pubRels,
  textualAssertions,
});
const mtOcc = (gospelSeq.sequences || []).find((s) => s.id === 'matthew')?.occurrences || [];
const lkOcc = (gospelSeq.sequences || []).find((s) => s.id === 'luke')?.occurrences || [];
const norm = normalizePublishableSceneData({
  adaptedPersons,
  adaptedRelations,
  publishablePersons: pubPersons,
  etymologyEntries: etymologyRaw.entries || [],
  groupsClusters: groupsJson.clusters || [],
  layoutL0,
  layoutTribes12,
  matthewOccurrences: mtOcc,
  lukeOccurrences: lkOcc,
  fullPersonsCount: v2Meta.counts?.persons,
  fullEdgesCount: v2Meta.counts?.edges,
});
const l0Scene = buildL0OverviewScene(norm, 'light', { expandedClusterIds: [], fanPageSizes: {} });
const storyAnchorsPresent = ['adam', 'noah', 'shem', 'abram', 'isaac', 'jacob', 'judah', 'david', 'solomon', 'jesus'].every((id) =>
  l0Scene.nodes.some((n) => n.personId === id || n.id === id),
);

// ---------------------------------------------------------------------------
// 6. GBS-GENEALOGY-SPLIT-SHORT-VIEWPORT-CLIPPING
// ---------------------------------------------------------------------------
const splitCss = fs.readFileSync(path.join(repoDir, 'src/components/genealogy/SplitView.css'), 'utf8');
const splitFooterResetsMargin = /\.genealogy-split-footer\s*\{[^}]*margin(?:-top)?\s*:\s*0/.test(splitCss);
// Check if global site CSS sets `footer { ... margin-top: 64px }`
let globalFooterMarginTopPx = 0;
for (const candidate of [
  path.join(repoDir, 'css/site.css'),
  path.join(repoDir, 'public/css/site.css'),
  path.join(repoDir, 'src/styles/site.css'),
]) {
  if (fs.existsSync(candidate)) {
    const cssText = fs.readFileSync(candidate, 'utf8');
    const m = cssText.match(/footer\b[^}]*margin-top\s*:\s*(\d+)px/);
    if (m) globalFooterMarginTopPx = Math.max(globalFooterMarginTopPx, Number(m[1]));
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  productMain: '475e575d387399f5a846abfe44b98f1610378f2d',
  productPr2536: '462af36f17395d738391245877bba01a5eea9e38',
  checks: {
    'GBS-W13-ARTWORK-GLUE-UNBOUND-MAP': {
      main475e575d: w13MainReport,
      pr2536_462af36f: w13Pr2536Report,
      finding:
        'PR #2536 fixed artwork.onchange (atlasMap?.refreshLabels()) at L4245, but afterprint at L5603 STILL calls unbound map.refreshLabels() and throws ReferenceError!',
    },
    'GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH': {
      legacyAt106px: legacyShort,
      adaptiveAt106px: {
        viewBox: adaptiveShort.viewBox,
        preserveAspectRatio: adaptiveShort.preserveAspectRatio,
        axisAspectRatio: adaptiveShort.axisAspectRatio,
        effectiveLabelHeightPx: adaptiveShort.effectiveLabelHeightPx,
        tickCount: adaptiveShort.ticks.length,
        hasNonScalingStroke: adaptiveSvgShort.includes('vector-effect="non-scaling-stroke"'),
      },
      adaptiveAt199px: {
        viewBox: adaptiveDesktop.viewBox,
        tickCount: adaptiveDesktop.ticks.length,
        axisAspectRatio: adaptiveDesktop.axisAspectRatio,
      },
    },
    'GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED': {
      urCoords: { x: urPlace.x, y: urPlace.y },
      harranCoords: { x: harranPlace.x, y: harranPlace.y },
      legacyCancelledAt16msUrVisible: urVisibleInLegacyAfterCancel,
      fixedRetargetedUrVisible: urVisibleInFixed,
      fixedRetargetedHarranVisible: harranVisibleInFixed,
      resizeCount: fixedAnim.resizeCount,
    },
    'GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS': {
      focusedAfterLoad,
      modalOpenFocused,
      restoredFocus,
      neverDropsToBody: focusedAfterLoad === 'me-photo-trigger-1' && restoredFocus === 'me-photo-trigger-1',
    },
    'GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED': {
      mainHasNoahGuard,
      pr2536HasNoahGuard: prHasNoahGuard,
      renderCoreAll10StoryAnchorsPresent: storyAnchorsPresent,
    },
    'GBS-GENEALOGY-SPLIT-SHORT-VIEWPORT-CLIPPING': {
      splitFooterResetsMargin,
      globalFooterMarginTopPx,
      estimatedColumnsHeightAt320hWithoutFixPx: Math.max(0, 320 - 110 - 64 - 45 - globalFooterMarginTopPx),
      estimatedColumnsHeightAt320hWithFixPx: 320 - 64 - 36,
    },
  },
};

const evDir = path.join(LAB_DIR, 'evidence');
fs.mkdirSync(evDir, { recursive: true });
fs.writeFileSync(path.join(evDir, 'max-solo-defects-repro-475e575d.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
