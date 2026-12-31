#!/usr/bin/env node
/**
 * test-slice-contract.mjs — контрактные тесты интерактивного вертикального среза G09.
 * Zero-dep: импортирует app/slice-state.mjs и originals/ + evidence/ сцены.
 * Exit != 0 при провале; пишет receipt evidence/slice-contract-test.json.
 *
 * Проверяемый контракт (owner loop шаг 5 + #741 Gold-1/Gold-2):
 *   1. L0→L1: позиции сохранённых узлов Δ=0 (KEEP-геометрия).
 *   2. L1→L2→back→back: возврат идентичен исходному L0 (returnIntegrity).
 *   3. Статусы честные: матери — reviewed только при связи; 4 сына «мать не записана».
 *   4. Веера — реальные узлы (355), не декоративные точки.
 *   5. view-transition-name уникален для всех узлов (спека: дубликат → abort).
 *   6. Негативный контроль метрики Δ: смещение узла детектируется.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  initialState, expandToL1, openPerson, back,
  displacementDelta, returnIntegrity, motherStatus, fatherStatus, transitionName,
} from '../app/slice-state.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const j = async f => JSON.parse(await readFile(path.join(ROOT, f), 'utf8'));

const l0 = await j('evidence/scene-l0.json');
const l1 = await j('evidence/scene-l1.json');
const l2j = await j('evidence/scene-l2-judah.json');
const persons = await j('originals/persons.json');
const relations = await j('originals/relations.json');
const byId = new Map(persons.map(p => [p.id, p]));

const results = [];
const fail = (name, msg) => results.push({ name, ok: false, msg });
const pass = (name, detail) => results.push({ name, ok: true, detail });

// T1 — сцены загружены
{
  const ok = l0.kind === 'g09-l0' && l1.kind === 'g09-l1-jacob' && l2j.person === 'judah--gen-29-35';
  ok ? pass('T1-scenes', { anchors: l0.anchors.length, clusters: l0.clusters.length }) : fail('T1-scenes', 'shape');
}

// T2 — Δ=0 для сохранённых узлов (L0 → L1, KEEP-геометрия)
// id-маппинг: scene-l1.preservedL0 использует 'cluster--<slug>', scene-l0.clusters — '<slug>'.
{
  const norm = id => id.replace(/^cluster--/, '');
  const l0nodes = [...l0.anchors.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
                   ...l0.clusters.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }))];
  const ids = l1.preservedL0.map(n => norm(n.id));
  const preserved = l1.preservedL0.map(n => ({ ...n, id: norm(n.id) }));
  const { delta, checked } = displacementDelta(l0nodes, preserved, ids);
  delta === 0 && checked === 23
    ? pass('T2-delta-zero', { checked, delta })
    : fail('T2-delta-zero', `delta=${delta} checked=${checked}`);
}

// T3 — 12 сыновей реальны; отцовские статусы = relations.json (1 reviewed + 11 pending)
// Словарь: scene-l1 хранит сырой refsStatus ('editorially-reviewed' /
// 'relation-level-review-pending'); state machine — канонический ('reviewed'/'pending').
{
  const canon = s => s === 'editorially-reviewed' ? 'reviewed' : s === 'relation-level-review-pending' ? 'pending' : s;
  const sons = l1.sons;
  let reviewed = 0, okIds = true;
  for (const s of sons) {
    if (!byId.has(s.id)) okIds = false;
    const st = fatherStatus(relations, l1.center.id, s.id);
    if (st === 'reviewed') reviewed++;
    if (st !== canon(s.fatherStatus)) okIds = false;
  }
  okIds && sons.length === 12 && reviewed === 1
    ? pass('T3-fathers', { sons: 12, reviewed })
    : fail('T3-fathers', `sons=${sons.length} reviewed=${reviewed} okIds=${okIds}`);
}

// T4 — честные матери: ровно 4 «мать не записана» (Дан/Неффалим/Гад/Асир)
{
  const unrec = l1.sons.filter(s => motherStatus(relations, s.id).status === 'unrecorded');
  const names = unrec.map(s => s.name).sort();
  const expect = ['Гад', 'Дан', 'Неффалим', 'Асир'].sort();
  const matched = motherStatus(relations, l1.sons.find(s => s.id.startsWith('judah')).id);
  unrec.length === 4 && JSON.stringify(names) === JSON.stringify(expect) && matched.status === 'reviewed'
    ? pass('T4-mothers', { unrecorded: names, judah: matched })
    : fail('T4-mothers', `got=${names}`);
}

// T5 — L2 Иуда: связи честные; back→back = исходное состояние
{
  const scenes = { l1, l2: { 'judah--gen-29-35': l2j } };
  const s0 = initialState(scenes);
  const s1 = expandToL1(s0, l1.center.id);
  const s2 = openPerson(s1, 'judah--gen-29-35');
  const s3 = back(s2);
  const s4 = back(s3);
  const integrity = returnIntegrity(s0, s4);
  const rels = l2j.relations;
  const honest = rels.length === 3 && rels.every(r => r.status === 'reviewed' || r.status === 'pending');
  integrity && honest && s4.view === 'l0'
    ? pass('T5-return', { rels: rels.length, integrity })
    : fail('T5-return', `integrity=${integrity} honest=${honest}`);
}

// T6 — веера: 355 реальных membership'ов над 143 персонами (143/154 в кластерах),
// кривые непустые; декоративных точек нет (каждая кривая привязана к члену кластера)
{
  const members = new Set(l0.fanCurves.map(f => f.member));
  const clusterMembers = new Set(l0.clusters.flatMap(c => c.members.map(m => m.id ?? m)));
  const allReal = l0.fanCurves.every(f => clusterMembers.has(f.member));
  const ok = l0.fanCurves.length === 355 && members.size === 143 && allReal
    && l0.fanCurves.every(f => f.d && f.d.length > 10);
  ok ? pass('T6-fans', { curves: l0.fanCurves.length, uniqueMembers: members.size, allReal })
     : fail('T6-fans', `curves=${l0.fanCurves.length} unique=${members.size} allReal=${allReal}`);
}

// T7 — view-transition-name уникален (спека: дубликат → abort)
{
  const ids = [l1.center.id, ...l1.sons.map(s => s.id), 'judah--gen-29-35-card'];
  const names = ids.map(transitionName);
  const unique = new Set(names).size === names.length;
  unique ? pass('T7-vt-names', { count: names.length }) : fail('T7-vt-names', 'duplicates');
}

// T8 — негативный контроль метрики Δ: смещение детектируется
{
  const nodes = [{ id: 'a', x: 0, y: 0, w: 10, h: 10 }];
  const moved = [{ id: 'a', x: 3, y: 0, w: 10, h: 10 }];
  const { delta } = displacementDelta(nodes, moved, ['a']);
  delta === 3 ? pass('T8-negative-control', { delta }) : fail('T8-negative-control', `delta=${delta}`);
}

// T9 — рендер-смоук состояний (build-g09-slice.mjs): честные маркеры на месте
{
  try {
    const s0 = await readFile(path.join(ROOT, 'evidence/slice-states-l0.svg'), 'utf8');
    const s1 = await readFile(path.join(ROOT, 'evidence/slice-states-l1.svg'), 'utf8');
    const s2 = await readFile(path.join(ROOT, 'evidence/slice-states-l2.svg'), 'utf8');
    const ok = s0.includes('Иаков') && s0.includes('не навигация')
      && s1.includes('мать не записана') && s1.includes('Δ=0')
      && s2.includes('Иуда') && s2.includes('reviewed') && s2.includes('возврат');
    ok ? pass('T9-render-smoke', { bytes: [s0.length, s1.length, s2.length] }) : fail('T9-render-smoke', 'markers');
  } catch (e) { fail('T9-render-smoke', String(e)); }
}

const failed = results.filter(r => !r.ok);
const receipt = { suite: 'g09-slice-contract', wave: 4, date: '2026-12-10', results, pass: failed.length === 0 };
await writeFile(path.join(ROOT, 'evidence/slice-contract-test.json'), JSON.stringify(receipt, null, 1) + '\n');
for (const r of results) console.log(r.ok ? 'PASS' : 'FAIL', r.name, r.ok ? JSON.stringify(r.detail) : r.msg);
if (failed.length) { console.error(`[slice-contract] ${failed.length} FAIL`); process.exit(1); }
console.log('[slice-contract] ALL EXPECTATIONS PASS');
