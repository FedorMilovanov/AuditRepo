#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/gb-current';
const outPath = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  'evidence/wave13-gb-facts.json',
);

const head = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const headCommitterDate = execFileSync('git', ['-C', repoDir, 'show', '-s', '--format=%cI', 'HEAD'], { encoding: 'utf8' }).trim();

function walk(dir, ext) {
  const res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) res.push(...walk(p, ext));
    else if (e.name.endsWith(ext)) res.push(p);
  }
  return res;
}

// 1. Skip-link target tabindex delta vs 63c832e9 + scripts/skip-link-browser-contract.mjs baseline
const astroFiles = walk(path.join(repoDir, 'src'), '.astro').sort();
let skipLinkSourceCount = 0;
const targetsWithTabindex = [];
const targetsWithoutTabindex = [];
const sameFileMissingTabindex = [];

for (const f of astroFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(repoDir, f);
  const skipMatch = txt.match(/class="[^"]*skip-link[^"]*"[^>]*href="#([^"]+)"|href="#([^"]+)"[^>]*class="[^"]*skip-link[^"]*"/);
  if (skipMatch) {
    skipLinkSourceCount += 1;
    const tgt = skipMatch[1] || skipMatch[2];
    const idRe = new RegExp(`<[^>]*\\bid=["']${tgt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`);
    const tagMatch = txt.match(idRe);
    if (tagMatch && !/\btabindex\b/.test(tagMatch[0])) {
      sameFileMissingTabindex.push(`${rel}:#${tgt}`);
    }
  }
  for (const m of txt.matchAll(/<([a-zA-Z0-9-]+)([^>]*\bid=["'](main-content|content|kartyMain|atlasMain|stage)["'][^>]*)>/g)) {
    if (/\btabindex\b/.test(m[2])) targetsWithTabindex.push(`${rel}:${m[1]}#${m[3]}`);
    else targetsWithoutTabindex.push(`${rel}:${m[1]}#${m[3]}`);
  }
}

const skipContractSrc = fs.readFileSync(path.join(repoDir, 'scripts/skip-link-browser-contract.mjs'), 'utf8');
const baselineMatch = skipContractSrc.match(/const LANDMARK_GAP_BASELINE = (\d+);/);
const ownerMatches = [...skipContractSrc.matchAll(/\{\s*match:\s*([^,]+),\s*owner:\s*'([^']+)'\s*\}/g)].map((m) => ({
  match: m[1],
  owner: m[2],
}));
const routesLandmarksToGaps = /if\s*\(!movedFocus\s*&&\s*landmark\s*&&\s*landmark\.tabindexAttr\s*===\s*null\)\s*\{\s*\/\/[^\n]*\n\s*landmarkGaps\.push/.test(skipContractSrc);

// 2. Runtime reproduction of MapEngine interval leaks on shipped karty/_engine/map-engine.js
function reproduceMapEngineIntervalLeaks() {
  const code = fs.readFileSync(path.join(repoDir, 'karty/_engine/map-engine.js'), 'utf8');

  function makeEl(tag = 'div') {
    const listeners = new Map();
    const attrs = new Map();
    const children = [];
    let _innerHTML = '';
    const el = {
      tagName: String(tag).toUpperCase(),
      nodeType: 1,
      style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; }, getPropertyValue(k) { return this[k] || ''; } },
      dataset: {},
      className: '',
      classList: {
        _set: new Set(),
        add(...xs) { xs.forEach((x) => this._set.add(x)); },
        remove(...xs) { xs.forEach((x) => this._set.delete(x)); },
        toggle(x, f) { if (f === undefined) { if (this._set.has(x)) this._set.delete(x); else this._set.add(x); } else if (f) this._set.add(x); else this._set.delete(x); },
        contains(x) { return this._set.has(x); },
      },
      children,
      childNodes: children,
      set innerHTML(v) {
        _innerHTML = String(v || '');
        if (_innerHTML === '') children.length = 0;
      },
      get innerHTML() { return _innerHTML; },
      textContent: '',
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(c) { c.parentElement = el; children.push(c); return c; },
      prepend(c) { c.parentElement = el; children.unshift(c); return c; },
      insertBefore(c) { c.parentElement = el; children.unshift(c); return c; },
      remove() {},
      contains(n) { return n === el || children.some((c) => c.contains?.(n)); },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      removeEventListener(type, fn) {
        if (!listeners.has(type)) return;
        listeners.set(type, listeners.get(type).filter((f) => f !== fn));
      },
      dispatch(type, ev = {}) {
        const event = { type, preventDefault() {}, stopPropagation() {}, target: el, currentTarget: el, ...ev };
        for (const fn of (listeners.get(type) || [])) fn(event);
      },
      querySelector(sel) {
        if (sel.includes('data-zoom=in') || sel.includes('data-zoom="in"')) return btnIn;
        if (sel.includes('data-zoom=out')) return btnOut;
        if (sel.includes('data-zoom=reset')) return btnReset;
        if (sel.includes('.me-progress__fill')) return progressFill;
        return fallbackNode;
      },
      querySelectorAll() { return []; },
      closest() { return null; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 1200, height: 800, right: 1200, bottom: 800 }; },
      getBBox() { return { x: 0, y: 0, width: 100, height: 20 }; },
      focus() {},
      scrollIntoView() {},
      get clientWidth() { return 1200; },
      get clientHeight() { return 800; },
    };
    return el;
  }

  const btnIn = makeEl('button');
  const btnOut = makeEl('button');
  const btnReset = makeEl('button');
  const progressFill = makeEl('div');
  const fallbackNode = makeEl('div');

  const activeIntervals = new Map();
  let nextIntervalId = 1;
  let zoomTickCountAfterDestroy = 0;

  const docListeners = new Map();
  const winListeners = new Map();
  const bodyEl = makeEl('body');
  const headEl = makeEl('head');
  const docEl = makeEl('html');

  const documentStub = {
    body: bodyEl,
    head: headEl,
    documentElement: docEl,
    activeElement: bodyEl,
    createElement: (t) => makeEl(t),
    createElementNS: (_ns, t) => makeEl(t),
    createTextNode: (t) => ({ nodeType: 3, nodeValue: t }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (t, fn) => {
      if (!docListeners.has(t)) docListeners.set(t, []);
      docListeners.get(t).push(fn);
    },
    removeEventListener: (t, fn) => {
      if (docListeners.has(t)) docListeners.set(t, docListeners.get(t).filter((f) => f !== fn));
    },
  };

  const sandbox = {
    console,
    Math, Date, Number, String, Boolean, Array, Object, Set, Map, JSON, RegExp, Error, Promise,
    URL, URLSearchParams, performance,
    parseInt, parseFloat, isNaN, isFinite,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    IntersectionObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    navigator: { clipboard: { writeText: async () => {} } },
    document: documentStub,
    setInterval(fn, ms) {
      const id = nextIntervalId++;
      activeIntervals.set(id, { id, ms, fn });
      return id;
    },
    clearInterval(id) {
      activeIntervals.delete(id);
    },
    setTimeout(_fn, _ms) { return 1; },
    clearTimeout() {},
    addEventListener(t, fn) {
      if (!winListeners.has(t)) winListeners.set(t, []);
      winListeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      if (winListeners.has(t)) winListeners.set(t, winListeners.get(t).filter((f) => f !== fn));
    },
    location: { href: 'https://gospod-bog.ru/karty/ishod/', search: '', hash: '' },
    history: { replaceState() {} },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  const container = makeEl('div');
  const route = {
    meta: { id: 'repro', title: 'Repro', width: 1900, height: 1430, minW: 300, maxW: 2600 },
    layers: [],
    stages: [{ id: 's1', title: 'S1', color: '#fff' }],
    places: [{ id: 'p1', name: 'P1', stage: 's1', x: 500, y: 500 }],
    routes: [],
    stories: [],
  };

  const inst = sandbox.MapEngine.createMap(container, route, {});
  const intervalsBeforeInteraction = [...activeIntervals.values()].map((x) => x.ms);

  btnIn.dispatch('touchstart');
  const intervalsDuringHold = [...activeIntervals.values()].map((x) => x.ms);
  btnIn.dispatch('touchcancel');
  const intervalsAfterTouchCancel = [...activeIntervals.values()].map((x) => x.ms);

  inst.destroy();
  const intervalsAfterDestroy = [...activeIntervals.values()].map((x) => x.ms);

  for (const item of activeIntervals.values()) {
    if (item.ms === 120) {
      item.fn();
      zoomTickCountAfterDestroy += 1;
    }
  }

  return {
    intervalsBeforeInteraction,
    intervalsDuringHold,
    intervalsAfterTouchCancel,
    intervalsAfterDestroy,
    leakedProgressInterval150msAfterDestroy: intervalsAfterDestroy.includes(150),
    leakedZoomRepeat120msAfterTouchCancel: intervalsAfterTouchCancel.includes(120),
    leakedZoomRepeat120msAfterDestroy: intervalsAfterDestroy.includes(120),
    zoomTickExecutedAfterDestroy: zoomTickCountAfterDestroy > 0,
  };
}

// 3. Runtime reproduction of js/glossary.js network failure non-recovery
async function reproduceGlossaryNoRecovery() {
  const code = fs.readFileSync(path.join(repoDir, 'js/glossary.js'), 'utf8');
  let fetchCount = 0;
  const winListeners = new Map();
  const docListeners = new Map();

  const articleStub = {
    nodeType: 1,
    querySelectorAll: () => [],
    closest: () => null,
  };

  const sandbox = {
    console,
    Promise, Object, Array, String, Number, RegExp, Set, Map, Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
    NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 },
    fetch: async () => {
      fetchCount += 1;
      throw new Error('Simulated transient network failure');
    },
    document: {
      querySelector: (sel) => (sel.includes('article') ? articleStub : null),
      querySelectorAll: () => [],
      addEventListener: (t, fn) => {
        if (!docListeners.has(t)) docListeners.set(t, []);
        docListeners.get(t).push(fn);
      },
    },
    addEventListener: (t, fn) => {
      if (!winListeners.has(t)) winListeners.set(t, []);
      winListeners.get(t).push(fn);
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  await new Promise((r) => setTimeout(r, 20));
  const afterFailureFetchCount = fetchCount;
  const runtimeAfterFailure = {
    hasDict: Boolean(sandbox.window.__gbGlossaryRuntime?.dict),
    promiseCleared: sandbox.window.__gbGlossaryRuntime?.promise === null,
    windowOnlineListeners: (winListeners.get('online') || []).length,
    documentVisibilityListeners: (docListeners.get('visibilitychange') || []).length,
    documentListenersRegistered: [...docListeners.keys()],
  };

  for (const fn of (winListeners.get('online') || [])) fn({ type: 'online' });
  await new Promise((r) => setTimeout(r, 10));

  return {
    afterFailureFetchCount,
    runtimeAfterFailure,
    fetchCountAfterOnlineEvent: fetchCount,
    autoRetriedOnOnline: fetchCount > afterFailureFetchCount,
  };
}

// 4. Genealogy Nahor/Bethuel lineage misattribution & live publishable projection audit
function auditGenealogyNahorBethuel() {
  const v1 = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/genealogy/genealogy.json'), 'utf8'));
  const persons = v1.persons || [];
  const byId = new Map(persons.map((p) => [p.id, p]));

  const nahorSerug = byId.get('nahor_serug');
  const terah = byId.get('terah');
  const bethuel = byId.get('bethuel');
  const nahorHaran = byId.get('nahor_haran') || null;

  let danglingChildrenCount = 0;
  let asymmetricMotherLinksCount = 0;
  for (const p of persons) {
    for (const c of (p.children || [])) {
      if (!byId.has(c)) danglingChildrenCount += 1;
      else {
        const child = byId.get(c);
        if (child.father !== p.id && child.mother !== p.id) asymmetricMotherLinksCount += 1;
      }
    }
  }

  const pubPersons = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
  const pubRels = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
  const pubMeta = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/genealogy/v2/publishable/meta.json'), 'utf8'));
  const v2Edges = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/genealogy/v2/edges.json'), 'utf8'));

  const pubPersonList = Array.isArray(pubPersons) ? pubPersons : (pubPersons.persons || []);
  const pubRelList = Array.isArray(pubRels) ? pubRels : (pubRels.relations || pubRels.edges || []);
  const rodosloviyeAstro = fs.readFileSync(path.join(repoDir, 'src/pages/rodosloviye/index.astro'), 'utf8');
  const kinshipGuard = fs.readFileSync(path.join(repoDir, 'scripts/genealogy-canonical-kinship-regression-contract.mjs'), 'utf8');

  const pubNahorSerugChildren = pubRelList
    .filter((r) => r.from === 'nahor--gen-11-22' && r.kind === 'parent')
    .map((r) => ({ to: r.to, role: r.role, source: r.source }));

  const v2BethuelEdges = v2Edges
    .filter((e) => e.to === 'bethuel--gen-22-22' || (e.from === 'terah--gen-11-24' && e.to === 'nahor--gen-11-26'))
    .map((e) => ({ from: e.from, to: e.to, kind: e.kind || e.type || null }));

  return {
    rodosloviyeImportsPublishable: rodosloviyeAstro.includes('data/genealogy/v2/publishable/persons.json')
      && rodosloviyeAstro.includes('data/genealogy/v2/publishable/relations.json'),
    v1PersonCount: persons.length,
    v1NahorSerugChildren: nahorSerug?.children || [],
    v1TerahChildren: terah?.children || [],
    v1NahorHaranPresent: Boolean(nahorHaran),
    v1BethuelFather: bethuel?.father || null,
    v1BethuelRef: bethuel?.ref || null,
    v1DanglingChildrenCount: danglingChildrenCount,
    v1AsymmetricParentChildCount: asymmetricMotherLinksCount,
    publishableHasNahorGen1126: pubPersonList.some((p) => p.id === 'nahor--gen-11-26'),
    publishableNahorSerugOutgoingParentRels: pubNahorSerugChildren,
    publishableMetaHasUnresolvedNahorHaran: JSON.stringify(pubMeta).includes('nahor_haran'),
    v2InternalEdgesAlreadyLinkNahorGen1126ToBethuel: v2BethuelEdges.some(
      (e) => e.from === 'nahor--gen-11-26' && e.to === 'bethuel--gen-22-22',
    ),
    v2BethuelEdges,
    kinshipGuardChecksBethuelOrNahor: /bethuel|nahor/.test(kinshipGuard),
  };
}

// 5. Dependency lockfile versions & minor JS/SVG observations
const lock = JSON.parse(fs.readFileSync(path.join(repoDir, 'package-lock.json'), 'utf8'));
const pkgs = lock.packages || {};
const dependencyVersions = {
  parse5: pkgs['node_modules/parse5']?.version || null,
  svgo: pkgs['node_modules/svgo']?.version || null,
  cssSelect: pkgs['node_modules/css-select']?.version || null,
  nthCheck: pkgs['node_modules/nth-check']?.version || null,
};

const siteJs = fs.readFileSync(path.join(repoDir, 'js/site.js'), 'utf8');
const invalidPercentViewBoxMatches = [...siteJs.matchAll(/viewBox="[^"]*%[^"]*"/g)].map((m) => m[0]);

const mapRepro = reproduceMapEngineIntervalLeaks();
const glossaryRepro = await reproduceGlossaryNoRecovery();
const genealogyAudit = auditGenealogyNahorBethuel();

const payload = {
  generatedAt: new Date().toISOString(),
  gbMain: { head, headCommitterDate },
  skipLinkTargetFocusOmitted: {
    astroFilesWithSkipLink: skipLinkSourceCount,
    targetsWithTabindexCount: targetsWithTabindex.length,
    targetsWithoutTabindexCount: targetsWithoutTabindex.length,
    targetsWithoutTabindex,
    sameFileMissingTabindex,
    contractLandmarkGapBaseline: baselineMatch ? Number(baselineMatch[1]) : null,
    contractRoutesToLandmarkGapsWithoutAssertingLanding: routesLandmarksToGaps,
    contractDeclaredLayoutOwners: ownerMatches,
  },
  mapEngineIntervalLeaks: mapRepro,
  glossaryNetworkFailureNoRecovery: glossaryRepro,
  genealogyNahorBethuelMisattributed: genealogyAudit,
  dependencyAdvisoryLockfileVersions: dependencyVersions,
  secondaryObservations: {
    jsSiteInvalidPercentViewBox: invalidPercentViewBoxMatches,
  },
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(payload, null, 2));
