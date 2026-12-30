#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/gb-current';
const outFile = process.argv[3];

function readText(rel) {
  return fs.readFileSync(path.join(repoDir, rel), 'utf8');
}

function readJson(rel) {
  return JSON.parse(readText(rel));
}

const headSha = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

// 1. PR #2627: MapEngine interval leak re-check on exact main@1577c857
function testMapEngine() {
  const code = readText('karty/_engine/map-engine.js');
  let nextId = 1;
  const intervals = new Map();
  let zoomTicks = 0;

  let btnIn;
  let btnOut;
  let btnReset;
  let progressFill;
  let fallbackNode;

  function makeNode(tag = 'div') {
    const attrs = {};
    const listeners = {};
    const cls = new Set();
    return {
      tagName: String(tag).toUpperCase(),
      className: '',
      classList: {
        add: (...a) => a.forEach((x) => cls.add(x)),
        remove: (...a) => a.forEach((x) => cls.delete(x)),
        toggle: (x, f) => (f === undefined ? (cls.has(x) ? cls.delete(x) : cls.add(x)) : (f ? cls.add(x) : cls.delete(x))),
        contains: (x) => cls.has(x),
      },
      style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' },
      dataset: {},
      children: [],
      parentNode: null,
      textContent: '',
      innerHTML: '',
      value: '',
      scrollTop: 0,
      clientWidth: 1200,
      clientHeight: 800,
      appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
      insertBefore(c) { c.parentNode = this; this.children.push(c); return c; },
      remove() {
        if (this.parentNode) {
          this.parentNode.children = this.parentNode.children.filter((x) => x !== this);
        }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] ?? null; },
      hasAttribute(k) { return k in attrs; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); },
      removeEventListener(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((x) => x !== fn); },
      dispatch(type, extra = {}) {
        for (const fn of (listeners[type] || [])) fn({ type, preventDefault() {}, stopPropagation() {}, ...extra });
      },
      querySelector(sel) {
        if (sel.includes('data-zoom=in') || sel.includes('data-zoom="in"')) return btnIn;
        if (sel.includes('data-zoom=out')) return btnOut;
        if (sel.includes('data-zoom=reset')) return btnReset;
        if (sel.includes('.me-progress__fill')) return progressFill;
        return fallbackNode;
      },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 1200, height: 800, right: 1200, bottom: 800 }; },
      getBBox() { return { x: 0, y: 0, width: 100, height: 20 }; },
      focus() {},
      blur() {},
      click() {},
      scrollIntoView() {},
      closest() { return null; },
    };
  }

  btnIn = makeNode('button');
  btnOut = makeNode('button');
  btnReset = makeNode('button');
  progressFill = makeNode('div');
  fallbackNode = makeNode('div');
  const container = makeNode('div');

  const doc = {
    body: makeNode('body'),
    documentElement: makeNode('html'),
    head: makeNode('head'),
    createElement: (t) => makeNode(t),
    createElementNS: (_ns, t) => makeNode(t),
    createTextNode: (t) => ({ nodeType: 3, nodeValue: t }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
    activeElement: null,
  };
  doc.activeElement = doc.body;

  const winListeners = new Map();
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
    CSS: { escape: (x) => String(x) },
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: { clipboard: { writeText: async () => {} } },
    document: doc,
    setInterval(fn, ms) {
      const id = nextId++;
      intervals.set(id, { fn, ms });
      return id;
    },
    clearInterval(id) { intervals.delete(id); },
    setTimeout() { return 1; },
    clearTimeout() {},
    addEventListener(t, fn) {
      if (!winListeners.has(t)) winListeners.set(t, []);
      winListeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      if (winListeners.has(t)) winListeners.set(t, winListeners.get(t).filter((f) => f !== fn));
    },
    location: { href: 'https://gospod-bog.ru/karty/ishod/', search: '', pathname: '/karty/ishod/', hash: '' },
    history: { replaceState() {} },
    CustomEvent: class { constructor(t) { this.type = t; } },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  const instance = sandbox.MapEngine.createMap(container, {
    meta: { id: 'repro', title: 'Repro', width: 1900, height: 1430, minW: 300, maxW: 2600 },
    layers: [],
    stages: [{ id: 's1', title: 'S1', color: '#fff' }],
    places: [{ id: 'p1', name: 'P1', stage: 's1', x: 500, y: 500 }],
    routes: [],
    stories: [],
  }, {});

  const intervalsBeforeInteraction = [...intervals.values()].map((x) => x.ms);
  btnIn.dispatch('touchstart');
  const intervalsDuringHold = [...intervals.values()].map((x) => x.ms);
  btnIn.dispatch('touchcancel');
  const intervalsAfterTouchCancel = [...intervals.values()].map((x) => x.ms);

  btnIn.dispatch('mousedown');
  const intervalsDuringMouseHold = [...intervals.values()].map((x) => x.ms);
  (winListeners.get('blur') || []).forEach((fn) => fn({ type: 'blur' }));
  const intervalsAfterWindowBlur = [...intervals.values()].map((x) => x.ms);

  const ticksBeforeDestroy = zoomTicks;
  instance.destroy();
  const intervalsAfterDestroy = [...intervals.values()].map((x) => x.ms);
  for (const item of intervals.values()) {
    if (item.ms === 120) {
      item.fn();
      zoomTicks += 1;
    }
  }

  return {
    source_markers: {
      has_intervals_set: code.includes('const _intervals = new Set'),
      has_stop_interval: code.includes('function _stopInterval'),
      has_touchcancel: code.includes("'touchcancel'"),
      has_pointercancel: code.includes("'pointercancel'"),
      has_window_blur: code.includes("_on(window, 'blur', stopZoomRepeat)"),
      has_window_pagehide: code.includes("_on(window, 'pagehide', stopZoomRepeat)"),
      has_destroy_clear: code.includes('_intervals.forEach(_stopInterval)'),
      has_correctness_workflow: fs.existsSync(path.join(repoDir, '.github/workflows/map-engine-correctness.yml')),
      has_correctness_browser_test: fs.existsSync(path.join(repoDir, 'scripts/map-engine-correctness-browser-test.mjs')),
    },
    intervalsBeforeInteraction,
    intervalsDuringHold,
    intervalsAfterTouchCancel,
    intervalsDuringMouseHold,
    intervalsAfterWindowBlur,
    intervalsAfterDestroy,
    leakedProgressInterval150msAfterDestroy: intervalsAfterDestroy.includes(150),
    leakedZoomRepeat120msAfterTouchCancel: intervalsAfterTouchCancel.includes(120),
    leakedZoomRepeat120msAfterWindowBlur: intervalsAfterWindowBlur.includes(120),
    leakedZoomRepeat120msAfterDestroy: intervalsAfterDestroy.includes(120),
    zoomTickExecutedAfterDestroy: zoomTicks > ticksBeforeDestroy,
  };
}

// 2. PR #2631: Source Link Audit closure on exact main@1577c857
function testSourceLinkAudit() {
  const otstuplenie = readText('src/content/articles/otstuplenie-ot-very-iuda-evreyam-6.mdx');
  const lawson = readText('src/components/article-pilots/lawson/sourceRegistry.ts');
  const ammi = readText('src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx');
  const kdAuto = readText('src/components/article-pilots/kod-da-vinchi/KodDaVinchiSectionSummaryTitleAuto.astro');
  const kdMdx = readText('src/content/articles/kod-da-vinchi.mdx');
  const auditScript = readText('scripts/source-link-audit.js');

  let contractTestsPass = false;
  let contractTestsSummary = '';
  try {
    const out = execFileSync('node', [
      '--test',
      'scripts/source-link-audit-contract-test.cjs',
      'scripts/source-link-audit-main-trigger-contract.cjs',
    ], { cwd: repoDir, encoding: 'utf8' });
    contractTestsPass = true;
    const passMatch = out.match(/# pass (\d+)/);
    const failMatch = out.match(/# fail (\d+)/);
    contractTestsSummary = `pass=${passMatch ? passMatch[1] : '?'} fail=${failMatch ? failMatch[1] : '?'}`;
  } catch (err) {
    contractTestsPass = false;
    contractTestsSummary = String(err.message || err).slice(0, 200);
  }

  return {
    biblegateway_live_url_removed: !otstuplenie.includes('(https://www.biblegateway.com/resources/reformation-study-bible/Col.1.23)'),
    biblegateway_wayback_present: otstuplenie.includes('https://web.archive.org/web/20240315051506/https://www.biblegateway.com/resources/reformation-study-bible/Col.1.23'),
    lilys_href_removed: !lawson.includes("href: 'https://lilys.ai/en/notes/913688'"),
    sermonaudio_href_present: lawson.includes("href: 'https://www.sermonaudio.com/sermons/1211172035597'"),
    penelope_ammian_present: ammi.includes('https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/22%2A.html'),
    penelope_josephus_present_in_both:
      kdAuto.includes('https://penelope.uchicago.edu/josephus/ant-4.html') &&
      kdMdx.includes('https://penelope.uchicago.edu/josephus/ant-4.html'),
    auditor_incomplete_chain_reprobe_present:
      auditScript.includes('INCOMPLETE_CHAIN_CODES') &&
      auditScript.includes('UNABLE_TO_VERIFY_LEAF_SIGNATURE') &&
      auditScript.includes('checkServerIdentity'),
    contract_tests_pass: contractTestsPass,
    contract_tests_summary: contractTestsSummary,
  };
}

// 3. Glossary still open on main@1577c857
function testGlossary() {
  const code = readText('js/glossary.js');
  const winListeners = {};
  const docListeners = {};
  const articleRoot = { tagName: 'ARTICLE', querySelectorAll: () => [], getAttribute: () => null };
  const doc = {
    body: { tagName: 'BODY', querySelectorAll: () => [] },
    addEventListener(ev, fn) { (docListeners[ev] ||= []).push(fn); },
    removeEventListener() {},
    querySelector: () => articleRoot,
    querySelectorAll: () => [],
  };
  let fetches = 0;
  const win = {
    document: doc,
    addEventListener(ev, fn) { (winListeners[ev] ||= []).push(fn); },
    removeEventListener() {},
    fetch() { fetches++; return Promise.reject(new Error('NetworkError')); },
    GB: {},
  };
  const sandbox = {
    ...win,
    window: win,
    document: doc,
    console,
    Promise,
    Set,
    Map,
    Array,
    Object,
    String,
    RegExp,
    Error,
    setTimeout: () => 1,
    clearTimeout: () => {},
  };
  vm.runInNewContext(code, sandbox);
  const before = fetches;
  if (winListeners.online) winListeners.online.forEach((fn) => fn());
  return {
    fetchCallsInitial: before,
    onlineListenersCount: (winListeners.online || []).length,
    visibilityListenersCount: (docListeners.visibilitychange || []).length,
    autoRetriedOnOnline: fetches > before,
  };
}

// 4. Genealogy & W13 current-main facts on 1577c857
function testGenealogyAndW13() {
  const v1 = readJson('data/genealogy/genealogy.json');
  const v1Map = new Map(v1.persons.map((p) => [p.id, p]));
  const v2Persons = readJson('data/genealogy/v2/publishable/persons.json');
  const v2Relations = readJson('data/genealogy/v2/publishable/relations.json');
  const v2Meta = readJson('data/genealogy/v2/publishable/meta.json');
  const contractSrc = readText('scripts/genealogy-browser-contract.mjs');
  const avraamMapSrc = readText('src/components/karty/avraam/AvraamMap.astro');
  const w13EnginePath = 'public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js';
  const w13EngineSrc = readText(w13EnginePath);

  let danglingChildrenRefsCount = 0;
  let motherChildAsymmetryCount = 0;
  for (const p of v1.persons) {
    for (const cid of p.children || []) {
      if (!v1Map.has(cid)) danglingChildrenRefsCount++;
    }
    if (p.mother && v1Map.has(p.mother)) {
      const m = v1Map.get(p.mother);
      if (!(m.children || []).includes(p.id)) motherChildAsymmetryCount++;
    }
  }

  const bethuel = v1Map.get('bethuel');
  const nahorSerug = v1Map.get('nahor_serug');
  const bethuelV2 = v2Persons.find((p) => p.id === 'bethuel--gen-22-22');
  const nahorHaranV2 = v2Persons.find((p) => p.id === 'nahor--gen-11-26');
  const bethuelParentEdgesV2 = v2Relations.filter((r) => r.kind === 'parent' && r.to === 'bethuel--gen-22-22').map((r) => r.from);

  const skipContract = readText('scripts/skip-link-browser-contract.mjs');
  const baselineMatch = skipContract.match(/LANDMARK_GAP_BASELINE\s*=\s*(\d+)/);

  const lock = readJson('package-lock.json');

  return {
    live_route_uses_publishable: readText('src/pages/rodosloviye/index.astro').includes('data/genealogy/v2/publishable/persons.json'),
    v1_persons_count: v1.persons.length,
    v2_publishable_persons_count: v2Persons.length,
    v2_publishable_relations_count: v2Relations.length,
    v1_nahor_haran_present: v1Map.has('nahor_haran'),
    v1_nahor_serug_children: nahorSerug ? nahorSerug.children : null,
    v1_bethuel_father: bethuel ? bethuel.father : null,
    v1_dangling_children_refs: danglingChildrenRefsCount,
    v1_mother_child_asymmetry: motherChildAsymmetryCount,
    v2_nahor_haran_present: Boolean(nahorHaranV2),
    v2_bethuel_present: Boolean(bethuelV2),
    v2_bethuel_parent_edges: bethuelParentEdgesV2,
    v2_unresolved_terah_to_nahor_haran: (v2Meta.unresolved || []).some((u) => JSON.stringify(u).includes('nahor_haran')),
    main_contract_has_noah_l0_assertion: contractSrc.includes("['adam', 'noah', 'abram', 'david', 'jesus']") && contractSrc.includes('Initial L0 must show every story anchor'),
    w13_avraam_loads_pinned_engine: avraamMapSrc.includes('66c6ad36a9d15d33-map-engine.js'),
    w13_unbound_refresh_labels_calls: (w13EngineSrc.match(/\bmap\.refreshLabels\s*\(/g) || []).length,
    skip_link_landmark_gap_baseline: baselineMatch ? Number(baselineMatch[1]) : null,
    lockfile_parse5_version: lock.packages?.['node_modules/parse5']?.version || null,
    lockfile_svgo_version: lock.packages?.['node_modules/svgo']?.version || null,
  };
}

const report = {
  audited_at_utc: new Date().toISOString(),
  product_repo: 'FedorMilovanov/gb-is-my-strength',
  product_head_sha: headSha,
  pr2627_map_engine: testMapEngine(),
  pr2631_source_links: testSourceLinkAudit(),
  glossary_recovery: testGlossary(),
  genealogy_and_w13_and_remaining: testGenealogyAndW13(),
};

const json = JSON.stringify(report, null, 2) + '\n';
if (outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, json, 'utf8');
}
process.stdout.write(json);
