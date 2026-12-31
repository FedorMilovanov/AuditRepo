#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || process.env.GB_REPO;
if (!repoDir) throw new Error('Pass the exact Product checkout path as argv[2] or GB_REPO');
const outPath = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  'evidence/current-main-runtime-probe.json',
);

// The source files were downloaded individually from the immutable GitHub ref
// recorded in AUDIT_PRODUCT_SHA; use that identity rather than a temp checkout's HEAD.
const head = process.env.AUDIT_PRODUCT_SHA || execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

// This sparse exact-source probe intentionally evaluates only MapEngine and glossary.

// 1. Runtime reproduction of MapEngine interval leaks on real karty/_engine/map-engine.js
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

  // Trigger hold-to-zoom via touchstart, then touchcancel (which is unhandled), then destroy()
  btnIn.dispatch('touchstart');
  const intervalsDuringHold = [...activeIntervals.values()].map((x) => x.ms);
  btnIn.dispatch('touchcancel');
  const intervalsAfterTouchCancel = [...activeIntervals.values()].map((x) => x.ms);

  inst.destroy();
  const intervalsAfterDestroy = [...activeIntervals.values()].map((x) => x.ms);

  // Verify leaked 120ms zoom interval still executes flyTo/zoomOnce after destroy()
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

// 2. Runtime reproduction of js/glossary.js network failure non-recovery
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

  // Dispatch 'online' event on window — verify no automatic retry occurs
  for (const fn of (winListeners.get('online') || [])) fn({ type: 'online' });
  await new Promise((r) => setTimeout(r, 10));

  return {
    afterFailureFetchCount,
    runtimeAfterFailure,
    fetchCountAfterOnlineEvent: fetchCount,
    autoRetriedOnOnline: fetchCount > afterFailureFetchCount,
  };
}

const mapRepro = reproduceMapEngineIntervalLeaks();
const glossaryRepro = await reproduceGlossaryNoRecovery();

const sourceFiles = ['karty/_engine/map-engine.js', 'js/glossary.js'];
const sourceIdentity = Object.fromEntries(sourceFiles.map((relativePath) => {
  const bytes = fs.readFileSync(path.join(repoDir, relativePath));
  const gitHeader = Buffer.from(`blob ${bytes.length}\0`);
  return [relativePath, {
    gitBlob: crypto.createHash('sha1').update(gitHeader).update(bytes).digest('hex'),
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  }];
}));

const payload = {
  gbMain: { head },
  sourceIdentity,
  mapEngineIntervalLeaks: mapRepro,
  glossaryNetworkFailureNoRecovery: glossaryRepro,
  limitations: [
    'Deterministic Node VM DOM/timer/fetch stubs; not a browser or physical-device witness.',
    'No production build or live deployed UI test.',
    'No bounded-retry-after-connectivity-restoration behavior is claimed for Product main.',
  ],
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(payload, null, 2));
