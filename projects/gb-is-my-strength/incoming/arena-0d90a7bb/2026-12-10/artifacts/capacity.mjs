// CAPACITY: the runtime recomputes layout client-side in a useMemo over the whole
// corpus. Measure what happens when the certified corpus grows toward the raw
// corpus (3056 persons) that the owner's vision explicitly wants visible.
import dagre from '@dagrejs/dagre';
import fs from 'fs';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;
const parentOf = new Map();
for (const r of relations) if (r.kind === 'parent') {
  if (!parentOf.has(r.to)) parentOf.set(r.to, []);
  parentOf.get(r.to).push(r.from);
}

function timeDagre(n, seedChain) {
  // synthetic but structurally faithful: a spine of length n*0.45 plus branch fans,
  // matching the real corpus shape (one deep chain + wide sibling clusters).
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  const chain = Math.round(n * seedChain);
  for (let i = 0; i < chain; i++) g.setNode('c' + i, { width: NODE_W, height: NODE_H });
  for (let i = 1; i < chain; i++) g.setEdge('c' + (i - 1), 'c' + i);
  let rest = n - chain, k = 0;
  while (rest > 0) {
    const host = Math.floor(Math.random() * chain);
    const fan = Math.min(rest, 3 + Math.floor(Math.random() * 8));
    for (let j = 0; j < fan; j++) { g.setNode('b' + (k++), { width: NODE_W, height: NODE_H }); g.setEdge('c' + host, 'b' + (k - 1)); }
    rest -= fan;
  }
  const t0 = process.hrtime.bigint();
  dagre.layout(g);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  return { n, chain, ms: +ms.toFixed(0) };
}

const real = (() => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  for (const [c, ps] of parentOf) for (const p of ps) g.setEdge(p, c);
  const t0 = process.hrtime.bigint();
  dagre.layout(g);
  return { n: persons.length, edges: g.edgeCount(), ms: +(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0) };
})();

console.log('REAL publishable corpus layout:', JSON.stringify(real));
for (const n of [500, 1000, 2000, 3056]) {
  const runs = [timeDagre(n, 0.45), timeDagre(n, 0.45), timeDagre(n, 0.45)];
  console.log(`synthetic n=${n}:`, runs.map(r => r.ms + 'ms').join(' / '));
}
