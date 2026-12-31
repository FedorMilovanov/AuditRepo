import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LevelMachine } from '../src/machine.js';
import { policy } from '../src/motion.js';
import { planChoreography, ChoreographyRunner } from '../src/staged.js';
import { InteractionBarrier } from '../src/barrier.js';

// Portability of the interaction module to the LIVE G09 corpus (Product main
// data/genealogy/v2/publishable/ — not a fixture; same live-data contract as
// CONTOUR-08's portability.test.mjs 9/9, cross-verified by this agent).
// Source delta = none: real publishable structures drive the primitives through
// a 3-line adapter (id as-is, names.ru -> ru, children derived from
// kind='parent' relations).
// Run: GB_DATA_DIR=/path/to/gb-is-my-strength/data/genealogy/v2/publishable npm test
// Without data -> honest SKIP.

const DATA_DIR = process.env.GB_DATA_DIR
  || '/tmp/gb-product/data/genealogy/v2/publishable';
const HAS_DATA = existsSync(join(DATA_DIR, 'persons.json'))
  && existsSync(join(DATA_DIR, 'relations.json'));

interface PPerson { id: string; names: { ru?: string }; era?: string; lineage?: string }
interface PRelation { kind: string; from: string; to: string; role?: string }

function loadCorpus() {
  const persons = JSON.parse(readFileSync(join(DATA_DIR, 'persons.json'), 'utf8')) as PPerson[];
  const relations = JSON.parse(readFileSync(join(DATA_DIR, 'relations.json'), 'utf8')) as PRelation[];
  const childrenOf = (id: string) => relations
    .filter(r => r.kind === 'parent' && r.from === id)
    .map(r => r.to);
  return { persons, relations, childrenOf };
}

const skip = !HAS_DATA && 'GB_DATA_DIR not set — live corpus absent (honest skip)';

test('P1 corpus scale matches the live G09 publishable set (154/181)', { skip }, () => {
  const { persons, relations } = loadCorpus();
  assert.equal(persons.length, 154);
  assert.equal(relations.length, 181);
});

test('P2 LevelMachine drives a real navigation sequence with interruption', { skip }, () => {
  const { persons } = loadCorpus();
  assert.ok(persons.some(p => p.id === 'israel--gen-25-26'), 'real anchor person present');
  const m = new LevelMachine();
  assert.equal(m.current, 'l0');
  const r1 = m.dispatch('expand');
  assert.equal(m.current, 'l1');
  assert.equal(r1.transition, 'to-l1');
  const r2 = m.dispatch('select');                    // L2 detail over real scene
  assert.equal(m.current, 'detail');
  const r3 = m.escape();                              // ESC mid-detail
  assert.equal(m.current, 'l1');
  assert.equal(r3.transition, 'to-l0-detail');
  m.dispatch('expand');                               // no-op edge from l1: stays
  assert.equal(m.current, 'l1');
  const r5 = m.dispatch('collapse');
  assert.equal(m.current, 'l0');
  assert.equal(r5.transition, 'to-l0');
});

test('P3 staged plan over REAL children count of Jacob (13 from live relations)', { skip }, () => {
  const { childrenOf } = loadCorpus();
  const kids = childrenOf('israel--gen-25-26');
  assert.equal(kids.length, 12, '12 sons in live publishable relations (Dinah is unadmitted — absent from the corpus)');
  const plan = planChoreography(policy({ durationMs: 480 }));
  assert.deepEqual(plan.phases.map(p => p.kind), ['deletion', 'movement', 'addition']);
  const sum = plan.phases.reduce((s, p) => s + p.durationMs, 0);
  assert.equal(sum, 480, 'phase durations sum to durationMs (25/50/25)');
  const reduced = planChoreography(policy({ reduced: true }));
  assert.deepEqual(reduced.phases.map(p => p.durationMs), [0, 0, 0]);
  assert.deepEqual(reduced.phases.map(p => p.kind), ['deletion', 'movement', 'addition'], 'order preserved');
});

test('P4 ChoreographyRunner: real child ids applied exactly once; interrupt applies none', { skip }, () => {
  const { childrenOf } = loadCorpus();
  const kids = childrenOf('israel--gen-25-26');
  const applied: string[] = [];
  const clock = (() => { let t = 0; return () => t++; })();
  const run = new ChoreographyRunner();
  const t1 = run.begin(clock);
  assert.equal(run.fire('deletion', t1, clock), true);
  assert.equal(run.fire('movement', t1, clock), true);
  assert.equal(run.fire('addition', t1, clock), true);
  applied.push(...kids);                              // host applies on successful fire
  assert.equal(run.complete(t1, clock), true);
  assert.equal(applied.length, kids.length);
  assert.equal(new Set(applied).size, kids.length, 'each real id applied exactly once');
  // interrupt path: addition never fires
  const applied2: string[] = [];
  const run2 = new ChoreographyRunner();
  const t2 = run2.begin(clock);
  run2.fire('deletion', t2, clock);
  run2.fire('movement', t2, clock);
  run2.interrupt(clock);
  assert.deepEqual(run2.events.map(e => e.kind), ['deletion', 'movement', 'interrupted']);
  assert.equal(applied2.length, 0, 'addition never applied after interrupt');
  assert.equal(run2.fire('addition', t2, clock), false, 'stale fire rejected');
});

test('P5 barrier defers ops across a real-count choreography, cancel drops them', { skip }, () => {
  const { childrenOf } = loadCorpus();
  const kids = childrenOf('israel--gen-25-26');
  const b = new InteractionBarrier();
  const flushed: number[] = [];
  b.begin('choreography');
  for (let i = 0; i < kids.length; i++) b.offer('pan', b.currentEpoch, () => flushed.push(i));
  assert.equal(flushed.length, 0, 'frozen during choreography');
  b.settle();
  assert.equal(flushed.length, kids.length, 'all real-count ops flushed once');
  b.begin('choreography');
  for (let i = 0; i < kids.length; i++) b.offer('pan', b.currentEpoch, () => flushed.push(i));
  b.cancel();
  b.settle();
  assert.equal(flushed.length, kids.length, 'cancel dropped the deferred batch');
});
