/**
 * product-dagre.mjs — shared: run the SHIPPED dagre layout outside the browser.
 *
 * Extracted from dagre-replay.mjs so that the projection replay can start from the
 * same coordinates instead of duplicating the setup. Everything is read from the
 * product source at `P`: NODE_W/NODE_H from theme.ts, the graph options from the
 * `setGraph(...)` call in layout.ts, father/mother from the product's own adapter.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire('/home/user/work/');
const dagre = require('@dagrejs/dagre');

export async function runProductDagre(P) {
  const themeSrc = fs.readFileSync(path.join(P, 'src/components/genealogy/theme.ts'), 'utf8');
  const num = (name) => {
    const m = themeSrc.match(new RegExp(`export const ${name}\\s*=\\s*([0-9.]+)`));
    if (!m) throw new Error(`constant ${name} not found in theme.ts`);
    return Number(m[1]);
  };
  const NODE_W = num('NODE_W');
  const NODE_H = num('NODE_H');

  const layoutSrc = fs.readFileSync(path.join(P, 'src/components/genealogy/layout.ts'), 'utf8');
  const setGraphCall = layoutSrc.match(/setGraph\(\{([^}]*)\}\)/);
  if (!setGraphCall) throw new Error('setGraph(...) call not found in layout.ts');
  const graphOpts = {};
  for (const k of ['rankdir', 'ranksep', 'nodesep', 'marginx', 'marginy']) {
    const m = setGraphCall[1].match(new RegExp(`${k}:\\s*('[a-zA-Z]+'|[0-9]+)`));
    if (!m) throw new Error(`graph option ${k} not found in layout.ts`);
    graphOpts[k] = m[1].startsWith("'") ? m[1].slice(1, -1) : Number(m[1]);
  }

  const adapter = await import(pathToFileURL(path.join(P, 'src/components/genealogy/publishableAdapter.mjs')).href);
  const personsRaw = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
  const relationsRaw = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
  const persons = adapter.adaptPublishableGenealogy({ persons: personsRaw, relations: relationsRaw });

  const ids = new Set(persons.map((p) => p.id));
  const resolveParents = (p) => {
    const out = [];
    const primary = p.id === 'jesus' && p.mother && ids.has(p.mother) ? p.mother
      : p.father && ids.has(p.father) ? p.father
        : p.mother && ids.has(p.mother) ? p.mother : null;
    if (primary) out.push(primary);
    if (p.father && ids.has(p.father) && !out.includes(p.father)) out.push(p.father);
    if (p.mother && ids.has(p.mother) && !out.includes(p.mother)) out.push(p.mother);
    return out;
  };

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph(graphOpts);
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  let edgeCount = 0;
  for (const p of persons) {
    for (const parent of resolveParents(p)) { g.setEdge(parent, p.id); edgeCount++; }
  }
  dagre.layout(g);

  const pos = {};
  for (const p of persons) {
    const n = g.node(p.id);
    pos[p.id] = { x: n.x, y: n.y, w: NODE_W, h: NODE_H, rank: n.rank };
  }
  const xs = Object.values(pos).map((v) => v.x);
  const ys = Object.values(pos).map((v) => v.y);
  const bounds = {
    x: Math.min(...xs) - NODE_W / 2,
    y: Math.min(...ys) - NODE_H / 2,
    width: Math.max(...xs) - Math.min(...xs) + NODE_W,
    height: Math.max(...ys) - Math.min(...ys) + NODE_H,
  };

  return {
    persons, personsRaw, relationsRaw, pos, bounds, graphOpts, NODE_W, NODE_H, edgeCount,
    v1ByV2: new Map(personsRaw.map((p) => [p.id, p.v1Id])),
    byId: new Map(persons.map((p) => [p.id, p])),
    resolveParents,
  };
}
