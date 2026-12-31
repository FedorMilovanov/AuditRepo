#!/usr/bin/env node
/**
 * build-g09-slice.mjs — волна 4: интерактивный вертикальный срез G09 (лабораторный
 * кандидат, НЕ product delivery). Собирает самодостаточный app/g09-slice.html из
 * originals/ + evidence/scene-{l0,l1}.json + app/{slice-state,slice-render}.mjs
 * (единый источник истины, инлайнятся как есть), генерирует evidence/scene-l2-judah.json
 * и evidence/slice-states-{l0,l1,l2}.svg (визуальный контроль состояний).
 *
 * Контракт владельца (#2520 шаг 5): реальные переходы L0→L1→L2→возврат на реальных
 * данных с Δ=0; кандидат механики — View Transitions API (#741 Gold-1): feature
 * detection + мгновенный fallback, view-transition-name уникален (спека: дубликат
 * → abort), prefers-reduced-motion → анимация выключена (a11y).
 * Zero-dep. Запуск: node research/build-g09-slice.mjs → ALL EXPECTATIONS PASS.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { motherStatus, transitionName, initialState, expandToL1, openPerson, back, displacementDelta } from '../app/slice-state.mjs';
import { renderL0, renderL1, renderL2 } from '../app/slice-render.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const j = async f => JSON.parse(await readFile(path.join(ROOT, f), 'utf8'));

const l0 = await j('evidence/scene-l0.json');
const l1 = await j('evidence/scene-l1.json');
const persons = await j('originals/persons.json');
const relations = await j('originals/relations.json');
const byId = new Map(persons.map(p => [p.id, p]));

// ── evidence/scene-l2-judah.json — честная карточка персоны из данных ─────────
const l2scene = (() => {
  const pid = 'judah--gen-29-35';
  const p = byId.get(pid);
  const rels = relations.filter(r => r.from === pid || r.to === pid).map(r => {
    const other = r.from === pid ? r.to : r.from;
    return {
      to: other,
      name: byId.get(other)?.names.ru ?? other,
      dir: r.from === pid ? 'out' : 'in',
      role: r.role ?? r.kind,
      status: (r.evidence && r.evidence.refsStatus === 'editorially-reviewed') ? 'reviewed' : 'pending',
    };
  });
  return {
    kind: 'g09-l2-person',
    person: pid,
    name: p.names.ru,
    nameHe: p.names.he ?? null,
    role: p.role,
    lineage: p.lineage,
    firstRef: p.firstRef?.ru ?? null,
    ref: p.ref,
    significance: p.significance,
    chronologyMT: p.chronology?.mt ?? null,
    relations: rels,
    returnContract: 'возврат к предыдущему виду с сохранением контекста (Δ=0)',
  };
})();
await writeFile(path.join(ROOT, 'evidence/scene-l2-judah.json'), JSON.stringify(l2scene, null, 1) + '\n');
if (l2scene.relations.length !== 3) { console.error('[slice] L2 relations != 3'); process.exit(1); }

const scenes = { l0, l1, l2: { [l2scene.person]: l2scene } };

// ── evidence/slice-states-{l0,l1,l2}.svg — визуальный контроль состояний ─────
await writeFile(path.join(ROOT, 'evidence/slice-states-l0.svg'), renderL0(scenes));
await writeFile(path.join(ROOT, 'evidence/slice-states-l1.svg'), renderL1(scenes, relations, motherStatus, transitionName));
await writeFile(path.join(ROOT, 'evidence/slice-states-l2.svg'), renderL2(scenes, transitionName));

// ── app/g09-slice.html ───────────────────────────────────────────────────────
const stateMachine = await readFile(path.join(ROOT, 'app/slice-state.mjs'), 'utf8');
const renderer = await readFile(path.join(ROOT, 'app/slice-render.mjs'), 'utf8');
const data = JSON.stringify({ ...scenes, relations });

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>G09 вертикальный срез — лабораторный кандидат (НЕ product delivery)</title>
<style>
  body { margin: 0; font-family: Georgia, 'Times New Roman', serif; background: #faf7f0; color: #2c2a25; }
  header { padding: 10px 18px; background: #f2ead8; border-bottom: 2px solid #d9b36a; }
  header h1 { font-size: 17px; margin: 0 0 4px; color: #b98a2f; }
  header .meta { font-size: 11px; color: #6b6455; }
  #status { display: flex; flex-wrap: wrap; gap: 14px; padding: 8px 18px; font-size: 12px; background: #fffdf8; border-bottom: 1px solid #e6dcc4; }
  #status b { color: #b98a2f; }
  #scene svg { display: block; margin: 0 auto; max-width: 100%; height: auto; }
  .hit { cursor: pointer; }
  .hit:hover rect { stroke-width: 3.5; }
  footer { padding: 8px 18px; font-size: 11px; color: #8a8474; }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
  }
  ::view-transition-group(*) { animation-duration: 450ms; }
</style>
</head>
<body>
<header>
  <h1>G09 — вертикальный срез: L0 → Иаков → персона → возврат (Δ=0) · лабораторный кандидат, НЕ product delivery</h1>
  <div class="meta">Реальные данные G09 (154 персоны · 355 узлов-вееров) · кликните золотой якорь «Иаков», затем «Иуда» · механика перехода: View Transitions API с fallback</div>
</header>
<div id="status"></div>
<div id="scene"></div>
<footer>Prototype Lab «g09-vertical-slice» (arena-bf3d809e) · state machine + рендеры: app/slice-state.mjs, app/slice-render.mjs (общие с research/test-slice-contract.mjs) · scene-модели детерминированы research/build-g09-l1-slice.mjs</footer>
<script type="module">
// ── app/slice-state.mjs (инлайн, единый источник истины) ────────────────────
${stateMachine}
// ── app/slice-render.mjs (инлайн, единый источник истины) ───────────────────
${renderer}
// ── данные сцен и сборка (research/build-g09-slice.mjs) ─────────────────────
const DATA = ${data};
const relationsData = DATA.relations;
const sceneEl = document.getElementById('scene');
const statusEl = document.getElementById('status');
const vtSupported = typeof document.startViewTransition === 'function';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function render() {
  sceneEl.innerHTML = state.view === 'l0' ? renderL0(DATA)
    : state.view === 'l1' ? renderL1(DATA, relationsData, motherStatus, transitionName)
    : renderL2(DATA, transitionName);
  const l0nodes = [...DATA.l0.anchors.map(({id,x,y,w,h})=>({id,x,y,w,h})), ...DATA.l0.clusters.map(({id,x,y,w,h})=>({id,x,y,w,h}))];
  const preserved = DATA.l1.preservedL0.map(n => ({ ...n, id: n.id.replace(/^cluster--/, '') }));
  const { delta } = displacementDelta(l0nodes, preserved, preserved.map(n=>n.id));
  statusEl.innerHTML =
    \`<span>Вид: <b>\${state.view.toUpperCase()}</b></span>\` +
    \`<span>Веера: <b>355 реальных membership'ов · 143 персоны</b> · 12 сыновей · 143/154 в кластерах</span>\` +
    \`<span>Δ сохранённых узлов: <b>\${delta === 0 ? '0 ✓' : delta + ' ✗'}</b></span>\` +
    \`<span>Mechanism: <b>View Transitions API: \${vtSupported ? 'активен (same-document morph)' : 'недоступен → мгновенный swap'}</b></span>\` +
    \`<span>reduced-motion: <b>\${reducedMotion ? 'да — анимация выключена' : 'нет'}</b></span>\`;
  for (const g of sceneEl.querySelectorAll('[data-anchor]')) g.addEventListener('click', () => go(() => { state = expandToL1(state, g.dataset.anchor); render(); }));
  for (const g of sceneEl.querySelectorAll('[data-person]')) g.addEventListener('click', () => go(() => { state = openPerson(state, g.dataset.person); render(); }));
  if (state.view !== 'l0') {
    const b = document.createElement('button');
    b.textContent = '← назад (возврат с сохранением контекста, Δ=0)';
    b.style.cssText = 'display:block;margin:10px auto;padding:8px 16px;font-family:inherit;font-size:13px;background:#b98a2f;color:#fff;border:0;border-radius:8px;cursor:pointer';
    b.addEventListener('click', () => go(() => { state = back(state); render(); }));
    sceneEl.appendChild(b);
  }
}

function go(mutate) {
  if (!vtSupported || reducedMotion) { mutate(); return; }
  document.startViewTransition(() => mutate());
}

let state = initialState(DATA);
render();
</script>
</body>
</html>`;

await mkdir(path.join(ROOT, 'app'), { recursive: true });
await writeFile(path.join(ROOT, 'app/g09-slice.html'), html);

// ── ожидания ────────────────────────────────────────────────────────────────
const failures = [];
if (!html.includes('view-transition-name')) failures.push('vt-names');
if (!html.includes('startViewTransition')) failures.push('vt-fallback');
if (!html.includes('мать не записана')) failures.push('honest-mother');
if (!html.includes('prefers-reduced-motion')) failures.push('reduced-motion');
if (html.includes('TODO')) failures.push('todo');
if (l0.fanCurves.length !== 355) failures.push('fans');
// Δ=0 по данным (не только в браузере)
{
  const norm = id => id.replace(/^cluster--/, '');
  const l0nodes = [...l0.anchors.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })), ...l0.clusters.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }))];
  const preserved = l1.preservedL0.map(n => ({ ...n, id: norm(n.id) }));
  const { delta, checked } = displacementDelta(l0nodes, preserved, preserved.map(n => n.id));
  if (delta !== 0 || checked !== 23) failures.push(`delta=${delta}/${checked}`);
}
console.log('[slice] html bytes:', html.length, '· l2 rels:', l2scene.relations.length, '· state svgs: 3');
if (failures.length) { console.error('[slice] FAIL:', failures.join(', ')); process.exit(1); }
console.log('[slice] ALL EXPECTATIONS PASS');
