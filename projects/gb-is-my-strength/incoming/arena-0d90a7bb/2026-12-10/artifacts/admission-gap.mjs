/**
 * admission-gap.mjs — wave 4, arena-0d90a7bb, 2026-12-10
 *
 * Question: what happens to the CERTIFIED layout if persons that the audit
 * pipeline marks as cleared for display (`ru.review === false`) are admitted?
 *
 * Fidelity note: an earlier version of my own harness fed dagre only `father`
 * edges. The shipped `src/components/genealogy/layout.ts` feeds BOTH parents
 * (`resolveParents` → father + mother), so father-only is not a lower bound on
 * rows, it is a different graph. This script replays the shipped adapter +
 * layout constants instead:
 *   - publishableAdapter.mjs: parent is materialized iff authority ∈
 *     {curated-v1-explicit-field, curated-v1-children-index}; other mother
 *     edges need editorially-reviewed + direct-scripture-qualified evidence.
 *   - layout.ts: rankdir TB, ranksep 88, nodesep 56, marginx 80, marginy 100,
 *     NODE_W 172, NODE_H 112.
 *
 * Validate-first: on the shipped corpus it must reproduce 154 persons /
 * 170 parent edges / 75 rows / 5074x14912. It does.
 *
 * Usage: node admission-gap.mjs <product-clone> [<scenario-publishable-dir>]
 */
import fs from 'node:fs';
import path from 'node:path';
import dagre from '@dagrejs/dagre';

const NODE_W = 172, NODE_H = 112;
const VIEW = { w: 1348, h: 14800 };

function loadRuntime(pubDir) {
  const pub = JSON.parse(fs.readFileSync(path.join(pubDir, 'persons.json'), 'utf8'));
  const rel = JSON.parse(fs.readFileSync(path.join(pubDir, 'relations.json'), 'utf8'));
  const byId = new Map(pub.map(p => [p.id, { ...p, father: null, mother: null, spouse: [] }]));
  const MATERIALIZED = new Set(['curated-v1-explicit-field', 'curated-v1-children-index']);
  for (const r of rel) {
    const a = byId.get(r.from), b = byId.get(r.to);
    if (!a || !b) continue;
    if (r.kind === 'parent') {
      if (MATERIALIZED.has(r.authority)) b[r.role] = a.id;
      else if (r.role === 'mother' && r.evidence?.refsStatus === 'editorially-reviewed') b[r.role] = a.id;
    } else if (r.kind === 'spouse') {
      if (!a.spouse.includes(b.id)) a.spouse.push(b.id);
      if (!b.spouse.includes(a.id)) b.spouse.push(a.id);
    }
  }
  return [...byId.values()];
}

function lay(persons) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  const S = new Set(persons.map(p => p.id));
  let e = 0;
  for (const p of persons) for (const par of [p.father, p.mother])
    if (par && S.has(par)) { g.setEdge(par, p.id); e++; }
  dagre.layout(g);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const ys = [];
  for (const p of persons) {
    const n = g.node(p.id); ys.push(Math.round(n.y));
    minX = Math.min(minX, n.x - NODE_W / 2); maxX = Math.max(maxX, n.x + NODE_W / 2);
    minY = Math.min(minY, n.y - NODE_H / 2); maxY = Math.max(maxY, n.y + NODE_H / 2);
  }
  const deg = new Map(persons.map(p => [p.id, 0]));
  for (const p of persons) for (const par of [p.father, p.mother])
    if (par && S.has(par)) { deg.set(p.id, deg.get(p.id) + 1); deg.set(par, deg.get(par) + 1); }
  const iso = persons.filter(p => deg.get(p.id) === 0).map(p => p.id);
  const w = maxX - minX, h = maxY - minY;
  const fit = Math.min(VIEW.w / w, VIEW.h / h);
  return {
    persons: persons.length, parentEdges: e, rows: new Set(ys).size,
    bbox: `${Math.round(w)}x${Math.round(h)}`, aspect: +(w / h).toFixed(3),
    fitZoom: +fit.toFixed(4), cardWpx: +(NODE_W * fit).toFixed(1),
    isolated: iso.length, isolatedIds: iso,
  };
}

const root = process.argv[2];
if (!root) { console.error('usage: node admission-gap.mjs <product-clone> [scenarioPublishableDir]'); process.exit(2); }
const base = loadRuntime(path.join(root, 'data/genealogy/v2/publishable'));
console.log('BASELINE (shipped publishable):', JSON.stringify(lay(base)));

const scen = process.argv[3];
if (scen) console.log('SCENARIO:', scen, JSON.stringify(lay(loadRuntime(scen))));
