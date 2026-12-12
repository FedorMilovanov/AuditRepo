#!/usr/bin/env node
/**
 * verify_peer_claims.cjs — Independent quantitative cross-verification of
 * AuditRepo PRs #736, #737, #738, #739, #741 against local read-only Product
 * checkout (/tmp/gb-product at 850a1ca48).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const repo = process.argv.includes('--repo')
  ? process.argv[process.argv.indexOf('--repo') + 1]
  : '/tmp/gb-product';

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(repo, rel), 'utf8'));

const pubPersonsRaw = readJson('data/genealogy/v2/publishable/persons.json');
const pubRelationsRaw = readJson('data/genealogy/v2/publishable/relations.json');
const groupsRaw = readJson('data/genealogy/v2/groups.json');
const fullPersonsRaw = readJson('data/genealogy/v2/persons.json');
const fullRelationsRaw = readJson('data/genealogy/v2/edges.json');
const layoutL0 = readJson('data/genealogy/v2/build/layout-l0.json');

const pubPersons = Array.isArray(pubPersonsRaw) ? pubPersonsRaw : (pubPersonsRaw.persons || []);
const pubRelations = Array.isArray(pubRelationsRaw) ? pubRelationsRaw : (pubRelationsRaw.relations || []);
const fullPersons = Array.isArray(fullPersonsRaw) ? fullPersonsRaw : (fullPersonsRaw.persons || []);
const fullRelations = Array.isArray(fullRelationsRaw) ? fullRelationsRaw : (fullRelationsRaw.relations || []);

const pubIds = new Set(pubPersons.map((p) => p.id));
const pubById = new Map(pubPersons.map((p) => [p.id, p]));
const fullByKey = new Map(fullPersons.map((p) => [p.key || p.id, p]));

// 1. Cluster memberships (#737, #739, #741)
const clusters = groupsRaw.clusters || [];
const nations = groupsRaw.nations || [];
let rawClusterMemberships = 0;
let admittedClusterMemberships = 0;
const distinctAdmittedInClusters = new Set();
const clusterDetails = [];

for (const c of clusters) {
  const members = c.memberIds || c.members || [];
  rawClusterMemberships += members.length;
  const admitted = members.filter((id) => pubIds.has(id));
  admittedClusterMemberships += admitted.length;
  for (const id of admitted) distinctAdmittedInClusters.add(id);
  clusterDetails.push({ id: c.id, raw: members.length, admitted: admitted.length });
}
const nonEmptyClusters = clusterDetails.filter((c) => c.admitted > 0).length;
const emptyClusters = clusterDetails.filter((c) => c.admitted === 0).map((c) => c.id);
const nationsAdmitted = nations.reduce((acc, n) => acc + (n.memberIds || n.members || []).filter((id) => pubIds.has(id)).length, 0);

// 2. REF06 & REF09 publishable bridge (#737, #741)
const jacobSonsIds = [
  'reuben--gen-29-32', 'simeon--gen-29-33', 'levi--gen-29-34', 'judah--gen-29-35',
  'dan--gen-30-6', 'naphtali--gen-30-8', 'gad--gen-30-11', 'asher--gen-30-13',
  'issachar--gen-30-18', 'zebulun--gen-30-20', 'joseph--gen-30-24', 'benjamin--gen-35-18',
];
const jacobId = 'israel--gen-25-26';
const jacobSonsReport = jacobSonsIds.map((sid) => {
  const parents = pubRelations.filter((r) => r.kind === 'parent' && r.to === sid);
  const father = parents.find((r) => r.from === jacobId);
  const mother = parents.find((r) => r.from !== jacobId);
  return {
    id: sid,
    inPublishable: pubIds.has(sid),
    paternalStatus: father ? father.evidence?.refsStatus : 'missing',
    motherId: mother ? mother.from : null,
    maternalStatus: mother ? mother.evidence?.refsStatus : 'missing',
  };
});

const missingRef09Check = [
  { name: 'Hagar', patterns: [/hagar/i, /агарь/i] },
  { name: 'Ishmael', patterns: [/ishmael/i, /измаил/i] },
  { name: 'Bilhah', patterns: [/bilhah/i, /валла/i, /вилха/i] },
  { name: 'Zilpah', patterns: [/zilpah/i, /зелфа/i] },
  { name: 'Dinah', patterns: [/dinah/i, /дина/i] },
].map((item) => {
  const inPub = pubPersons.filter((p) => item.patterns.some((re) => re.test(`${p.id} ${p.key} ${p.names?.ru} ${p.names?.en}`)));
  const inFull = fullPersons.filter((p) => item.patterns.some((re) => re.test(`${p.id} ${p.key} ${p.names?.ru} ${p.names?.en}`)));
  return {
    name: item.name,
    inPublishableCount: inPub.length,
    inFullV2Count: inFull.length,
    sampleFullIds: inFull.slice(0, 3).map((p) => p.id || p.key),
  };
});

// 3. Spine & Solomon -> Jesus path (#741)
const parentAdj = new Map();
for (const r of pubRelations) {
  if (r.kind === 'parent' || r.kind === 'legal-parent') {
    if (!parentAdj.has(r.from)) parentAdj.set(r.from, []);
    parentAdj.get(r.from).push({ to: r.to, kind: r.kind });
  }
}
function findShortestPath(start, target) {
  const q = [[start]];
  const seen = new Set([start]);
  while (q.length) {
    const pathArr = q.shift();
    const cur = pathArr[pathArr.length - 1];
    if (cur === target) return pathArr;
    for (const edge of parentAdj.get(cur) || []) {
      if (!seen.has(edge.to)) {
        seen.add(edge.to);
        q.push([...pathArr, edge.to]);
      }
    }
  }
  return null;
}
const solomonToJesus = findShortestPath('solomon--2sa-5-14', 'jesus--isa-7-14');
const legalParentEdges = pubRelations.filter((r) => r.kind === 'legal-parent').map((r) => ({ from: r.from, to: r.to }));

// 4. Layout-l0 bbox (#739, #741)
let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
for (const n of layoutL0.nodes || []) {
  minX = Math.min(minX, n.x);
  maxX = Math.max(maxX, n.x + (n.w || 0));
  minY = Math.min(minY, n.y);
  maxY = Math.max(maxY, n.y + (n.h || 0));
}

// 5. Dagre longest rank depth & spouse pair gaps (#736)
const inDeg = new Map();
for (const p of pubPersons) inDeg.set(p.id, 0);
for (const r of pubRelations) {
  if (r.kind === 'parent' || r.kind === 'legal-parent') {
    inDeg.set(r.to, (inDeg.get(r.to) || 0) + 1);
  }
}
const depth = new Map();
const topoQ = [];
for (const [id, d] of inDeg.entries()) {
  if (d === 0) { topoQ.push(id); depth.set(id, 0); }
}
while (topoQ.length) {
  const u = topoQ.shift();
  const du = depth.get(u);
  for (const e of parentAdj.get(u) || []) {
    depth.set(e.to, Math.max(depth.get(e.to) || 0, du + 1));
    inDeg.set(e.to, inDeg.get(e.to) - 1);
    if (inDeg.get(e.to) === 0) topoQ.push(e.to);
  }
}
const maxDagRank = Math.max(...depth.values());

const out = {
  anchorRepo: repo,
  publishableCounts: { persons: pubPersons.length, relations: pubRelations.length },
  clustersAudit: {
    totalClusters: clusters.length,
    rawClusterMemberships,
    admittedClusterMemberships,
    distinctAdmittedInClusters: distinctAdmittedInClusters.size,
    outsideAllClusters: pubPersons.length - distinctAdmittedInClusters.size,
    nonEmptyClusters,
    emptyClusters,
    nationsCount: nations.length,
    nationsAdmitted,
  },
  jacobFamilyAudit: {
    sonsAdmitted: jacobSonsReport.filter((s) => s.inPublishable).length,
    paternalReviewed: jacobSonsReport.filter((s) => s.paternalStatus === 'editorially-reviewed').length,
    paternalPending: jacobSonsReport.filter((s) => s.paternalStatus === 'relation-level-review-pending').length,
    maternalLinked: jacobSonsReport.filter((s) => s.motherId !== null).length,
    sonsMissingMother: jacobSonsReport.filter((s) => s.motherId === null).map((s) => s.id),
  },
  missingRef09Check,
  solomonToJesusPath: {
    nodeCount: solomonToJesus ? solomonToJesus.length : null,
    tail: solomonToJesus ? solomonToJesus.slice(-4) : null,
    legalParentEdges,
  },
  layoutL0Audit: {
    nodes: (layoutL0.nodes || []).length,
    edges: (layoutL0.edges || []).length,
    computedNodeExtent: { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY },
    declaredBounds: layoutL0.bounds || null,
  },
  dagLongestChainEdges: maxDagRank,
  dagLongestChainRanks: maxDagRank + 1,
};

const outPath = path.join(__dirname, 'peer-verification-results.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 2));
