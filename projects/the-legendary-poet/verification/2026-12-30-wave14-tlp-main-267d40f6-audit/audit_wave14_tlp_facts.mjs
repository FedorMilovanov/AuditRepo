#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';

const repoDir = process.argv[2] || '/tmp/tlp-current';
const outFile = process.argv[3] || path.resolve(
  'projects/the-legendary-poet/verification/2026-12-30-wave14-tlp-main-267d40f6-audit/evidence/wave14-tlp-facts.json',
);

const headSha = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

function loadTsAsScript(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  code = code.replace(/^import .*?;$/gm, '');
  code = code.replace(/\bexport\s+(?=const|function|async function)/g, '');
  code = code.replace(/^export\s+(?:type|interface)\b.*?;$/gm, '');
  code = code.replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\}/g, '');
  code = code.replace(/import\.meta\.env/g, '({ BASE_URL: "/" })');
  return stripTypeScriptTypes(code, { mode: 'transform' });
}

// 1. Canonical poem target authority (56 vs 115)
const suppCtx = { fetch: async () => ({}) };
vm.runInNewContext(
  `${loadTsAsScript(path.join(repoDir, 'src/data/runtime/supplementaryPoets.generated.ts'))}\nthis.supplementaryPoets = supplementaryPoets;`,
  suppCtx,
);
const suppIds = suppCtx.supplementaryPoets.flatMap((p) => p.poems.map((m) => m.id));

const explicitNames = ['vladimirMayakovsky', 'borisPasternak', 'afanasyFet', 'nikolayGumilev', 'annaAkhmatova'];
const explicitIds = [];
for (const name of explicitNames) {
  const ctx = {};
  vm.runInNewContext(
    `${loadTsAsScript(path.join(repoDir, 'src/data/library', `${name}.ts`))}\nthis.poet = ${name};`,
    ctx,
  );
  explicitIds.push(...ctx.poet.poems.map((m) => m.id));
}
const runtimePoemIds = new Set([...explicitIds, ...suppIds]);

const allLibFiles = fs.readdirSync(path.join(repoDir, 'src/data/library'))
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'musicTracks.ts');
const canonicalPoemIds = [];
for (const f of allLibFiles) {
  const varName = f.replace('.ts', '');
  const ctx = {};
  vm.runInNewContext(
    `${loadTsAsScript(path.join(repoDir, 'src/data/library', f))}\nthis.poet = ${varName};`,
    ctx,
  );
  canonicalPoemIds.push(...ctx.poet.poems.map((m) => m.id));
}
const canonicalSet = new Set(canonicalPoemIds);
const missingPoemIds = [...canonicalSet].filter((id) => !runtimePoemIds.has(id));

const genTargetsText = fs.readFileSync(path.join(repoDir, 'scripts/gen-community-targets.ts'), 'utf8');
const poemCardLines = fs.readFileSync(path.join(repoDir, 'src/components/poet-detail/PoemCard.tsx'), 'utf8').split(/\r?\n/);

// 2. Execute communityHumanCheck.ts loadTurnstile() in a fake DOM to reproduce dead-script recovery failure
let humanCheckSrc = fs.readFileSync(path.join(repoDir, 'src/utils/communityHumanCheck.ts'), 'utf8');
humanCheckSrc = humanCheckSrc
  .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];$/gm, '')
  .replace(/export\s+(?=function|async function|const|let)/g, '')
  .replace(/^export\s+type[\s\S]*?;/gm, '')
  .replace(/import\.meta\.env/g, '({})');
const humanCheckJs = stripTypeScriptTypes(humanCheckSrc, { mode: 'transform' });

const headChildren = [];
const timeoutsScheduled = [];
const fakeWindow = {
  turnstile: null,
  setTimeout: (fn, ms) => {
    timeoutsScheduled.push(ms);
    return timeoutsScheduled.length;
  },
};
const fakeDocument = {
  head: {
    appendChild(node) {
      headChildren.push(node);
      // Simulate first network error on injected script
      if (typeof node.onerror === 'function') {
        queueMicrotask(() => node.onerror(new Error('network error')));
      }
    },
  },
  createElement(tag) {
    return {
      tagName: tag.toUpperCase(),
      id: '',
      src: '',
      listeners: {},
      addEventListener(evt, fn) {
        this.listeners[evt] = this.listeners[evt] || [];
        this.listeners[evt].push(fn);
      },
    };
  },
  getElementById(id) {
    return headChildren.find((n) => n.id === id) || null;
  },
};
const humanCtx = {
  window: fakeWindow,
  document: fakeDocument,
  remoteEnabled: true,
  communityTurnstileSiteKey: '0xTESTKEY',
  communityTestHumanProof: '',
  Promise,
  console,
  setTimeout,
  clearTimeout,
};
vm.runInNewContext(`${humanCheckJs}\nthis.loadTurnstile = loadTurnstile;`, humanCtx);
const firstAttempt = await humanCtx.loadTurnstile();
const deadNodesInHeadAfterError = headChildren.filter((n) => n.id === 'tlp-turnstile-script').length;
const secondAttemptPromise = humanCtx.loadTurnstile();
// Second call attaches listener to stale dead script and schedules 5000ms fallback instead of injecting a new script
const raceResult = await Promise.race([
  secondAttemptPromise.then(() => 'resolved'),
  new Promise((r) => setTimeout(() => r('hung_waiting_on_dead_script_5000ms_timeout'), 25)),
]);

// 3. Execute communityTargetStore.ts in VM to prove C2 (helpful vote collapses 30 -> 10) & check C1 (no online listener)
let targetStoreSrc = fs.readFileSync(path.join(repoDir, 'src/utils/communityTargetStore.ts'), 'utf8');
targetStoreSrc = targetStoreSrc
  .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];$/gm, '')
  .replace(/\bexport\s+(?=function|async function|const|type|interface)/g, '')
  .replace(/^export\s+type[\s\S]*?;/gm, '');
const targetStoreJs = stripTypeScriptTypes(targetStoreSrc, { mode: 'transform' });

const targetStoreLines = fs.readFileSync(path.join(repoDir, 'src/utils/communityTargetStore.ts'), 'utf8').split(/\r?\n/);
const handleRemoteLineIdx = targetStoreLines.findIndex((l) => l.includes("mutation.kind !== 'rating'"));
const hasOnlineListenerInTargetStore = targetStoreLines.some((l) => l.includes("addEventListener('online'") || l.includes('addEventListener("online"'));

let remoteMutationCb = null;
const makePage = (pageNum) => ({
  comments: Array.from({ length: 10 }, (_, i) => ({
    id: `comment-${String(pageNum * 10 + i).padStart(8, '0')}`,
    targetType: 'poem',
    targetId: 'blok-5',
    author: `Reader ${pageNum}-${i}`,
    text: 'Test comment',
    helpful: 0,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, 100 - (pageNum * 10 + i))).toISOString(),
  })),
  nextCursor: pageNum < 2 ? { createdAt: '2026-01-01T00:00:00.000Z', id: `cursor-${pageNum}` } : null,
});

const targetStoreCtx = {
  remoteEnabled: true,
  averageScores: () => ({ overall: 0, dimensions: {} }),
  distributionFromRatings: () => ({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }),
  beginCommunityRemoteRead: () => {},
  finishCommunityRemoteRead: () => {},
  getLocalTargetSnapshot: () => ({ ratings: [], comments: [] }),
  getPendingTargetOverlay: () => ({ ratings: [], comments: [] }),
  subscribeCommunityRemoteMutations: (cb) => { remoteMutationCb = cb; return () => {}; },
  subscribeFeedback: () => () => {},
  emptyCommunityAggregate: (targetType, targetId) => ({
    targetType, targetId, ratingCount: 0, commentCount: 0, overall: 0, dimensions: {}, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, deviation: null,
  }),
  fetchTargetAggregate: async (targetType, targetId) => ({
    targetType, targetId, ratingCount: 1, commentCount: 30, overall: 5, dimensions: {}, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 }, deviation: null,
  }),
  fetchTargetCommentsPage: async (_t, _id, cursor) => {
    if (!cursor) return makePage(0);
    if (cursor.id === 'cursor-0') return makePage(1);
    return makePage(2);
  },
  Promise, Map, Set, Math, Date, JSON, Boolean, Number, String, Object, Array,
};
vm.runInNewContext(`${targetStoreJs}
this.subscribeFeedbackTarget = subscribeFeedbackTarget;
this.loadMoreFeedbackTargetComments = loadMoreFeedbackTargetComments;
this.getFeedbackTargetSnapshot = getFeedbackTargetSnapshot;
`, targetStoreCtx);

const unsubTarget = targetStoreCtx.subscribeFeedbackTarget('poem', 'blok-5', () => {}, 'full');
await new Promise((r) => setTimeout(r, 15));
await targetStoreCtx.loadMoreFeedbackTargetComments('poem', 'blok-5');
await targetStoreCtx.loadMoreFeedbackTargetComments('poem', 'blok-5');
const countBeforeHelpful = targetStoreCtx.getFeedbackTargetSnapshot('poem', 'blok-5').comments.length;
remoteMutationCb({ kind: 'helpful', targetType: 'poem', targetId: 'blok-5', commentId: 'comment-00000001' });
await new Promise((r) => setTimeout(r, 15));
const countAfterHelpful = targetStoreCtx.getFeedbackTargetSnapshot('poem', 'blok-5').comments.length;
unsubTarget();

// 4. Inspect AudioPlayerProvider.tsx closePlayer deferred reset (PR #734 #3)
const audioLines = fs.readFileSync(path.join(repoDir, 'src/components/music/AudioPlayerProvider.tsx'), 'utf8').split(/\r?\n/);
const closePlayerResetIdx = audioLines.findIndex((l) => l.includes('sourceTransitionRef.current = false;') && audioLines.slice(Math.max(0, audioLines.indexOf(l) - 3), audioLines.indexOf(l)).some((p) => p.includes('setTimeout')));

// 5. Inspect Vite 7.3.7 pin (PR #738)
const pkg = JSON.parse(fs.readFileSync(path.join(repoDir, 'package.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(repoDir, 'package-lock.json'), 'utf8'));

const payload = {
  generated_at_utc: new Date().toISOString(),
  product_repo: 'FedorMilovanov/TheLegendaryPoet',
  product_head_sha: headSha,
  findings: {
    community_target_authority: {
      generator_imports_truncated_poets_ts: genTargetsText.includes("from '../src/data/poets'"),
      poem_card_target_type_line: poemCardLines.findIndex((l) => l.includes('targetType="poem"')) + 1,
      runtime_poem_count: runtimePoemIds.size,
      canonical_poem_count: canonicalSet.size,
      missing_poem_count: missingPoemIds.length,
      sample_missing_ids: missingPoemIds.slice(0, 10),
      open_fix_pr: 734,
    },
    turnstile_dead_script_recovery: {
      first_attempt_result: firstAttempt,
      dead_script_retained_in_head: deadNodesInHeadAfterError,
      second_attempt_result: raceResult,
      scheduled_5000ms_timeouts: timeoutsScheduled,
      open_fix_pr: 734,
    },
    community_helpful_collapse_and_offline_stall: {
      file: 'src/utils/communityTargetStore.ts',
      handle_remote_mutation_line: handleRemoteLineIdx >= 0 ? handleRemoteLineIdx + 1 : null,
      handle_remote_mutation_text: handleRemoteLineIdx >= 0 ? targetStoreLines[handleRemoteLineIdx].trim() : null,
      vm_comments_loaded_before_helpful: countBeforeHelpful,
      vm_comments_loaded_after_helpful: countAfterHelpful,
      has_online_recovery_listener: hasOnlineListenerInTargetStore,
      open_fix_pr: 735,
    },
    audio_deferred_teardown: {
      file: 'src/components/music/AudioPlayerProvider.tsx',
      unconditional_settimeout_reset_line: closePlayerResetIdx >= 0 ? closePlayerResetIdx + 1 : null,
      open_fix_pr: 734,
    },
    vite_dev_server_advisory: {
      package_json_vite: pkg.devDependencies?.vite || null,
      package_lock_vite: lock.packages?.['node_modules/vite']?.version || null,
      advisory: 'GHSA-p4f5-76q4-ffq7',
      open_fix_pr: 738,
    },
  },
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  product_head_sha: headSha,
  runtime_poem_count: runtimePoemIds.size,
  canonical_poem_count: canonicalSet.size,
  missing_poem_count: missingPoemIds.length,
  turnstile_second_attempt: raceResult,
  dead_script_retained_in_head: deadNodesInHeadAfterError,
  handle_remote_mutation_line: payload.findings.community_helpful_collapse_and_offline_stall.handle_remote_mutation_line,
  vm_comments_before_helpful: countBeforeHelpful,
  vm_comments_after_helpful: countAfterHelpful,
  has_online_recovery_listener: hasOnlineListenerInTargetStore,
  audio_reset_line: payload.findings.audio_deferred_teardown.unconditional_settimeout_reset_line,
  vite_version: payload.findings.vite_dev_server_advisory.package_lock_vite,
}, null, 2));
