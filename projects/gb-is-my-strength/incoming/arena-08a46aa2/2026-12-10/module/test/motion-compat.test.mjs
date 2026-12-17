/**
 * motion-compat.test.mjs — motion compatibility tests для передачи ЯКОРЬ (#739).
 *
 * Контракт между явной интерполяцией (базовый driver, ts/src/motion.ts ЯКОРЬ,
 * pinned SHA 6064760f152da72db9942494d8fe42f92a94bd15) и VT presentation-слоем
 * (vt-safety.ts, выводы GOLD-1: Chromium 153.0.8010.0).
 *
 * Run:
 *   YAKOR_TS_DIR=/path/to/genealogy-anchored-expansion/ts \
 *   node --experimental-strip-types test/motion-compat.test.mjs
 *
 * YAKOR_TS_DIR должен указывать на собранную пакет ЯКОРЬ (npm install && npm test
 * кладёт JS в dist/). Без него — честный SKIP с инструкцией fetch.
 * Output: ../evidence/motion-compat-report.json
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, "..");
const EVID = join(PKG, "..", "evidence");
const YAKOR_SHA = "74fe142789e144650c0e8b93ac6e65161b325ccd"; // волна18 #739: Y14e приняты их сьютом, wording fix, 66/66; ранее 93a0e885 (65/65), 8c99ab6 (60/60), 411ed274 (49/49), 2b37ef7b (45/45), 5c24c8c5 (Y13b fix), 34bcbb55 (45/45), eb2b837f (32/32), 6064760 (25/25)

function fileURLToPath(u) { return new URL(u).pathname; }

const { createNameRegistry, isCapturableBox, prefersReducedMotion, INTERRUPTION_RULE, hasCrossDocAtRule } =
  await import(join(HERE, "..", "src", "vt-safety.ts"));

const checks = {};
const details = {};
let yakor = null;
let yakorSkipped = null;

const YAKOR_TS_DIR = process.env.YAKOR_TS_DIR || "/tmp/peer/yakor/ts";
const distEntry = join(YAKOR_TS_DIR, "dist", "src", "motion.js");

if (existsSync(distEntry)) {
  yakor = await import(pathToFileURL(distEntry).href);
} else {
  yakorSkipped =
    `motion.ts ЯКОРЬ не собран: нет ${distEntry}. ` +
    `Fetch: gh api repos/FedorMilovanov/AuditRepo/git/trees/arena/8533aa13-auditrepo?recursive=1 → ` +
    `projects/.../genealogy-anchored-expansion/ts (ref=${YAKOR_SHA}), затем cd ts && npm install && npm test.`;
}

if (yakor) {
  const { TransitionScheduler, TRUE_REDUCED, policy, startCameraTransition, easeInOutCubic } = yakor;
  const stagedEntry = join(YAKOR_TS_DIR, "dist", "src", "staged.js");
  const staged = existsSync(stagedEntry) ? await import(pathToFileURL(stagedEntry).href) : null;

  // Y1: экспортный контракт базового driver'а
  checks.Y1_yakor_api_present =
    typeof TransitionScheduler === "function" &&
    typeof TRUE_REDUCED === "object" && TRUE_REDUCED.reduced === true &&
    typeof policy === "function" && typeof startCameraTransition === "function" &&
    typeof easeInOutCubic === "function";

  // Y2: true reduced-motion = ровно один точный кадр (0 шагов интерполяции)
  const pRed = policy({ reduced: true });
  const sched = new TransitionScheduler();
  const lerpZ = (a, b, t) => ({ z: a.z + (b.z - a.z) * t });
  const trRed = sched.start({ z: 0 }, { z: 1 }, lerpZ, pRed);
  checks.Y2_true_reduced_single_frame =
    pRed === TRUE_REDUCED && pRed.frames === 1 && pRed.durationMs === 0 &&
    trRed.reduced === true && trRed.frames.length === 1 &&
    Math.abs(trRed.frames[0].z - 1) < 1e-12;

  // Y3: epoch-токены — ghost-free reentrancy (быстрый expand/collapse/expand)
  const t1 = sched.start({ z: 0 }, { z: 1 }, (a, b, t) => ({ z: a.z + (b.z - a.z) * t }));
  const t2 = sched.start({ z: 1 }, { z: 0 }, (a, b, t) => ({ z: a.z + (b.z - a.z) * t }));
  const staleOk = !sched.isLive(t1.token) && sched.isLive(t2.token);
  sched.cancelAll();
  checks.Y3_epoch_ghost_free = staleOk && !sched.isLive(t2.token) && t2.token > t1.token;

  // Y4: reduced-motion — платформа VT НЕ гасит автоматически (probe T5a/T5b),
  // поэтому выбор driver'а обязан консультировать гейт: reduced = policy.reduced || vtGate
  const vtGateDefault = prefersReducedMotion();            // Node: false — гейт не спит
  const vtGateForced = prefersReducedMotion(() => true);   // ОС: reduce → true
  checks.Y4_reduction_gate_required =
    vtGateDefault === false && vtGateForced === true &&
    (pRed.reduced || vtGateForced) === true &&
    (policy().reduced || vtGateDefault) === false;

  // Y5: VT как presentation-слой требует обоих guard'ов vt-safety:
  //   (а) duplicate-name registry (дубликат → ВЕСЬ переход пропускается, probe T4)
  //   (б) anchor только с rendered CSS box (probe T1–T3: svg-root ✓, <g>/<rect> ✗)
  const reg = createNameRegistry();
  const anchorOk =
    isCapturableBox({ tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml" }) &&
    isCapturableBox({ tagName: "svg", namespaceURI: "http://www.w3.org/2000/svg" }) &&
    !isCapturableBox({ tagName: "g", namespaceURI: "http://www.w3.org/2000/svg" });
  checks.Y5_vt_presentation_guards =
    reg.claim("gb-node").ok === true &&
    reg.claim("gb-node").ok === false && reg.claim("gb-node").reason === "duplicate" &&
    anchorOk;

  // Y6: прерывание совместимо в обе стороны: VT сам улаживает старый переход
  // (probe T6 — ручной cancel не нужен), явный driver держит тот же token guard
  // (cancelAll/isLive) → один guard может обслуживать оба driver'а.
  checks.Y6_interruption_dual_driver =
    typeof INTERRUPTION_RULE === "string" && INTERRUPTION_RULE.includes("settles") &&
    typeof sched.cancelAll === "function" && typeof sched.isLive === "function";

  // Y7: решение зафиксировано в README ЯКОРЬ (таблица VT vs explicit interpolation)
  const readme = join(YAKOR_TS_DIR, "README.md");
  if (existsSync(readme)) {
    const txt = readFileSync(readme, "utf8");
    checks.Y7_decision_table_recorded =
      /View Transition/i.test(txt) && /explicit interpolation|явн/i.test(txt);
    details.decision_table_present = true;
  } else {
    checks.Y7_decision_table_recorded = false;
    details.decision_table_present = false;
  }
  // Y9: staged choreography (обновление #739; Bach et al. arXiv:2009.02005):
  // порядок фаз строго deletion → movement → addition; reduced = нулевые
  // длительности, порядок сохранён (mental map без tween)
  if (staged) {
    const plan = staged.planChoreography(policy());
    const planRed = staged.planChoreography(TRUE_REDUCED);
    const kinds = plan.phases.map((p) => p.kind).join(",");
    const durs = plan.phases.reduce((n, p) => n + p.durationMs, 0);
    checks.Y9_staged_phase_order =
      kinds === "deletion,movement,addition" &&
      durs === policy().durationMs &&
      plan.reduced === false &&
      planRed.phases.every((p) => p.durationMs === 0) &&
      planRed.phases.map((p) => p.kind).join(",") === "deletion,movement,addition" &&
      planRed.reduced === true;

    // Y10: interrupt/reentrancy: stale-fire отклонён, interrupt => 'interrupted'
    // + scheduler.cancelAll (restore contract остаётся на хосте)
    const runner = new staged.ChoreographyRunner();
    const tok1 = runner.begin(() => 0);
    const fired1 = runner.fire("deletion", tok1, () => 1);
    const cancelled = runner.interrupt(() => 2);
    const evMid = runner.events.map((e) => e.kind).join(","); // до second begin (лог сбрасывается)
    const staleFire = runner.fire("movement", tok1, () => 3);
    const tok2 = runner.begin(() => 4);
    const staleOld = runner.fire("movement", tok1, () => 5);
    const freshFire = runner.fire("deletion", tok2, () => 6);
    const done = runner.complete(tok2, () => 7);
    const ev = runner.events.map((e) => e.kind).join(",");
    checks.Y10_staged_interrupt_contract =
      fired1 && cancelled && !staleFire && !staleOld && freshFire && done &&
      evMid === "deletion,interrupted" &&
      ev === "deletion,completed" &&
      runner.scheduler !== undefined;

    // Y11: reduced из staged-плана обязан гасить и VT presentation-слой:
    // общий gate = plan.reduced || vtGate (VT платформа не гасит сама — probe T5)
    const pr = staged.planChoreography(TRUE_REDUCED);
    checks.Y11_reduced_suppresses_vt_layer =
      (pr.reduced || prefersReducedMotion(() => false)) === true &&
      (plan.reduced || prefersReducedMotion(() => true)) === true;
  } else {
    checks.Y9_staged_phase_order = false;
    checks.Y10_staged_interrupt_contract = false;
    checks.Y11_reduced_suppresses_vt_layer = false;
  }
  // Y12: touch.ts (волна11) — pinch-инвариант «мировая точка под серединой
  // пальцев не двигается» (в т.ч. на клампе) + epoch-гард жестов + правило
  // GESTURE_REDUCED_RULE (direct manipulation => reduced-гейт неприменим)
  const touchEntry = join(YAKOR_TS_DIR, "dist", "src", "touch.js");
  const camEntry = join(YAKOR_TS_DIR, "dist", "src", "camera.js");
  if (existsSync(touchEntry) && existsSync(camEntry)) {
    const touch = await import(pathToFileURL(touchEntry).href);
    const camMod = await import(pathToFileURL(camEntry).href);
    const v = { w: 1600, h: 1000 };
    const prev = { a: { x: 600, y: 400 }, b: { x: 700, y: 400 } };
    const next = { a: { x: 620, y: 410 }, b: { x: 760, y: 430 } };
    const cam = { x: 100, y: 50, k: 1 };
    const anchor = camMod.screenToWorld(cam, touch.mid(prev), v);
    const cam2 = touch.pinchStep(cam, prev, next, v);
    const after = camMod.screenToWorld(cam2, touch.mid(next), v);
    const drift = Math.hypot(after.x - anchor.x, after.y - anchor.y);
    const camMax = { x: 0, y: 0, k: 64 };
    const anchorC = camMod.screenToWorld(camMax, touch.mid(prev), v);
    const cam4 = touch.pinchStep(camMax, prev, next, v); // ratio>1 -> clamp 64
    const after4 = camMod.screenToWorld(cam4, touch.mid(next), v);
    const driftClamp = Math.hypot(after4.x - anchorC.x, after4.y - anchorC.y);
    let st = touch.beginGesture({ epoch: 0, active: false, last: null }, prev);
    const mv1 = touch.moveGesture(st, cam, next, st.epoch, v);
    st = mv1.state;
    const mvStale = touch.moveGesture(st, cam, next, st.epoch + 5, v);
    st = touch.endGesture(st);
    const mvInactive = touch.moveGesture(st, cam, next, st.epoch, v);
    checks.Y12_touch_invariants =
      drift < 1e-6 && driftClamp < 1e-6 && cam4.k === 64 &&
      mv1.applied !== null &&
      mvStale.applied === null && mvStale.reason === "stale" &&
      mvInactive.applied === null && mvInactive.reason === "inactive" &&
      touch.GESTURE_REDUCED_RULE.includes("direct manipulation") &&
      touch.GESTURE_REDUCED_RULE.includes("reduced-motion gate not applicable");
    details.y12 = { drift, driftClamp, clampK: cam4.k };
  } else {
    checks.Y12_touch_invariants = false;
  }

  // Y13: vt.ts (волна11) — их vtPresentationAllowed обязан отвечать матрицей
  // моих guard'ов: unsupported/reduced/non-capturable/duplicate/no-at-rule => reject,
  // всё зелёное => allow; effectiveReduced = policy||vtGate (Y4); парсер at-rule
  // согласован с моим на реальных probe-страницах
  const yvtEntry = join(YAKOR_TS_DIR, "dist", "src", "vt.js");
  if (existsSync(yvtEntry)) {
    const yvt = await import(pathToFileURL(yvtEntry).href);
    const readPage = (f) => readFileSync(join(EVID, "vt-nav-fixtures", f), "utf8");
    const p1 = readPage("page1.html"), p1b3 = readPage("page1b3.html"); // реальные probe-страницы
    // свежий registry на каждый вызов (claim одноразовый — иначе маскирует причину)
    const support = { startViewTransition: true, viewTransitionName: true };
    const fresh = (over = {}) => ({
      support, anchor: { tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml" },
      name: "gb-anchor", registry: yvt.createNameRegistry(),
      policyReduced: false, vtGate: false, ...over,
    });
    const okAll = yvt.vtPresentationAllowed(fresh());
    const dupCheck = (() => { const r = yvt.createNameRegistry();
      const a = yvt.vtPresentationAllowed({ ...fresh({ registry: r, name: "d1" }) });
      const b = yvt.vtPresentationAllowed({ ...fresh({ registry: r, name: "d1" }) });
      return a.ok === true && b.ok === false && b.reason === "duplicate"; })();
    const red = yvt.vtPresentationAllowed(fresh({ policyReduced: true }));
    const svgG = yvt.vtPresentationAllowed(fresh({ anchor: { tagName: "g", namespaceURI: "http://www.w3.org/2000/svg" } }));
    const noRule = yvt.vtPresentationAllowed(fresh({ crossDocCss: p1 }));
    const withRule = yvt.vtPresentationAllowed(fresh({ crossDocCss: p1b3 }));
    const unsup = yvt.vtPresentationAllowed(fresh({ support: { startViewTransition: false, viewTransitionName: true } }));
    // Y13a: матрица guard'ов (свежие registries)
    checks.Y13a_vt_presentation_matrix =
      okAll.ok === true &&
      dupCheck &&
      red.ok === false && red.reason === "reduced-motion" &&
      svgG.ok === false && svgG.reason === "anchor-not-capturable" &&
      noRule.ok === false && noRule.reason === "missing-cross-doc-at-rule" &&
      unsup.ok === false && unsup.reason === "vt-unsupported" &&
      yvt.effectiveReduced(true, false) === true &&
      yvt.effectiveReduced(false, true) === true &&
      yvt.effectiveReduced(false, false) === false;
    // Y13b: согласие парсеров at-rule на РЕАЛЬНЫХ probe-страницах
    // (форма `navigation: auto;` с ';' — рабочая B3-форма runtime-проб)
    checks.Y13b_atrule_parser_agreement =
      yvt.hasCrossDocAtRule(p1) === false && hasCrossDocAtRule(p1) === false &&
      yvt.hasCrossDocAtRule(p1b3) === true && hasCrossDocAtRule(p1b3) === true;
    details.y13 = {
      okAll: okAll.ok, dupCheck, noRule: noRule.reason, withRule: withRule.ok,
      yvt_p1b3: yvt.hasCrossDocAtRule(p1b3), mine_p1b3: hasCrossDocAtRule(p1b3),
    };
  } else {
    checks.Y13a_vt_presentation_matrix = false;
    checks.Y13b_atrule_parser_agreement = false;
  }

  // Y14: InteractionBarrier (волна16, пин 8c99ab6) — независимый контракт-чек
  // их 5 правил docstring + контрпримеры ЗА ПРЕДЕЛАМИ их barrier.test:
  //   - stale-отказ именно во время choreography (у них stale проверен только в idle);
  //   - двойной begin без settle — один flush, без двойного применения;
  //   - наблюдаемое поведение 'transition' фиксируем в details (их тест 6 =
  //     immediate; PR-комментарий заявлял «переход камеры откладывается» —
  //     расхождение формулировки сообщаем честно, design-решение не навязываем);
  //   - фильтр `d.epoch === this.epoch` в settle недостижим через публичный API
  //     (invalidateAll уже чистит deferred) — фиксируем как наблюдение.
  const ybEntry = join(YAKOR_TS_DIR, "dist", "src", "barrier.js");
  if (existsSync(ybEntry)) {
    const { InteractionBarrier } = await import(pathToFileURL(ybEntry).href);
    const sub = {};

    // Y14a: хореография — 0 применений mid-phase, FIFO-flush на settle
    {
      const b = new InteractionBarrier(); const log = [];
      const e = b.begin("choreography");
      const rs = ["pan", "zoom", "pinch"].map((k) =>
        b.offer(k, e, () => log.push(k)));
      const midEmpty = log.length === 0 && b.snapshot().deferredCount === 3;
      b.settle();
      sub.a_defer_fifo = rs.every((r) => r === "deferred") && midEmpty &&
        JSON.stringify(log) === JSON.stringify(["pan", "zoom", "pinch"]);
    }
    // Y14b: invalidateAll (Back) — deferred падает, epoch монотонен, settle пуст
    {
      const b = new InteractionBarrier(); const log = [];
      const e = b.begin("choreography");
      b.offer("pan", e, () => log.push("pan"));
      const e2 = b.invalidateAll();
      b.settle();
      sub.b_invalidate_drops = e2 > e && log.length === 0 &&
        b.snapshot().deferredCount === 0 && b.snapshot().mode === "idle";
    }
    // Y14c: ghost-палец — жест чужой эпохи отклоняется (stale), ничего не apply
    {
      const b = new InteractionBarrier(); const log = [];
      const old = b.currentEpoch;
      b.invalidateAll();
      sub.c_stale_rejected =
        b.offer("pinch", old, () => log.push("x")) === "stale" && log.length === 0;
    }
    // Y14d: cancel (ESC) не откладывается; двойной settle идемпотентен
    {
      const b = new InteractionBarrier(); const log = [];
      const e = b.begin("choreography");
      b.offer("pan", e, () => log.push("pan"));
      b.cancel(); b.settle(); b.settle();
      const b2 = new InteractionBarrier(); const log2 = [];
      b2.offer("pan", b2.currentEpoch, () => log2.push("a"));
      b2.settle(); b2.settle();
      sub.d_cancel_idempotent = log.length === 0 && b.snapshot().mode === "idle" &&
        JSON.stringify(log2) === '["a"]' && b2.snapshot().deferredCount === 0;
    }
    // Y14e (контрпример вне их тестов): stale-эпоха ЗАХВАЧЕНА ДО второй
    // хореографии → отказ, а не defer/apply; двойной begin → один flush
    {
      const b = new InteractionBarrier(); const log = [];
      const staleEpoch = b.currentEpoch;      // 0
      b.begin("choreography");
      b.invalidateAll();                      // 1, idle
      b.begin("choreography");                // снова 1
      const r1 = b.offer("pan", staleEpoch, () => log.push("stale"));
      const e = b.currentEpoch;
      b.begin("choreography");                // двойной begin без settle
      b.offer("zoom", e, () => log.push("z"));
      b.settle();
      sub.e_stale_during_choreography_double_begin =
        r1 === "stale" && JSON.stringify(log) === '["z"]' &&
        b.snapshot().deferredCount === 0;
    }
    // details: наблюдаемое поведение transition-режима + достижимость фильтра
    {
      const b = new InteractionBarrier(); const log = [];
      const e = b.begin("transition");
      const r = b.offer("pan", e, () => log.push("pan"));
      details.y14 = {
        transition_offer: r,           // их тест6: 'applied' (immediate)
        transition_applied: log.length === 1,
        settle_epoch_filter_reachable_via_public_api: false, // invalidateAll чистит deferred до settle
      };
    }

    checks.Y14_barrier_contract =
      sub.a_defer_fifo && sub.b_invalidate_drops && sub.c_stale_rejected &&
      sub.d_cancel_idempotent && sub.e_stale_during_choreography_double_begin;
    details.y14_sub = sub;
  } else {
    checks.Y14_barrier_contract = false;
  }
} else {
  for (const k of ["Y1_yakor_api_present", "Y2_true_reduced_single_frame", "Y3_epoch_ghost_free",
    "Y4_reduction_gate_required", "Y5_vt_presentation_guards", "Y6_interruption_dual_driver",
    "Y7_decision_table_recorded"]) checks[k] = false;
}

// Y8: cross-doc at-rule остаётся обязательным для VT presentation на навигации
// (матрица A/B3/D/E: правило в ОБОИХ документах; страница1 — no-op)
checks.Y8_atrule_still_required =
  hasCrossDocAtRule("@view-transition { navigation: auto }") === true &&
  hasCrossDocAtRule("/* product css has none */") === false;

const allPass = Object.values(checks).every(Boolean);
const report = {
  module: "g09-motion-compat",
  purpose: "motion compatibility tests → ЯКОРЬ PR #739 (мандат MAX ATLAS)",
  yakor_pinned_sha: YAKOR_SHA,
  yakor_source_dir: YAKOR_TS_DIR,
  yakor_skipped: yakorSkipped,
  runtime: `node ${process.version} (--experimental-strip-types)`,
  generated: new Date().toISOString(),
  checks, details, all_pass: allPass,
  pass_count: Object.values(checks).filter(Boolean).length,
  total_count: Object.keys(checks).length,
};
mkdirSync(EVID, { recursive: true });
writeFileSync(join(EVID, "motion-compat-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  all_pass: allPass,
  pass: `${report.pass_count}/${report.total_count}`,
  skipped_reason: yakorSkipped,
  failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k),
}, null, 2));
process.exit(allPass ? 0 : 1);
