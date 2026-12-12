import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVT, createNameRegistry, isCapturableBox, prefersReducedMotion,
  effectiveReduced, hasCrossDocAtRule, vtPresentationAllowed, INTERRUPTION_RULE,
} from '../src/vt.js';

const HTML = { tagName: 'DIV', namespaceURI: 'http://www.w3.org/1999/xhtml' };
const SVG_ROOT = { tagName: 'svg', namespaceURI: 'http://www.w3.org/2000/svg' };
const SVG_G = { tagName: 'g', namespaceURI: 'http://www.w3.org/2000/svg' };

test('Y4: reduced gate is required for both drivers (platform does not gate VT)', () => {
  assert.equal(prefersReducedMotion(() => true), true);
  assert.equal(prefersReducedMotion(() => false), false);
  assert.equal(effectiveReduced(true, false), true);
  assert.equal(effectiveReduced(false, true), true, 'vtGate alone must force reduced');
  assert.equal(effectiveReduced(false, false), false);
});

test('Y5a: duplicate name → whole transition must be skipped (registry)', () => {
  const reg = createNameRegistry();
  assert.equal(reg.claim('gb-node').ok, true);
  const dup = reg.claim('gb-node');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'duplicate');
  assert.equal(reg.size, 1);
  assert.equal(reg.release('gb-node').ok, true);
  assert.equal(reg.release('gb-node').reason, 'not-claimed');
});

test('Y5b: capture boundary — HTML box and svg-root yes, SVG-internal no', () => {
  assert.equal(isCapturableBox(HTML), true);
  assert.equal(isCapturableBox(SVG_ROOT), true);
  assert.equal(isCapturableBox(SVG_G), false);
  assert.equal(isCapturableBox({ tagName: 'rect', namespaceURI: 'http://www.w3.org/2000/svg' }), false);
});

test('Y6: interruption rule documented; token guard coexists', () => {
  assert.ok(INTERRUPTION_RULE.includes('settles'));
});

test('Y8: cross-doc at-rule required in both documents', () => {
  assert.equal(hasCrossDocAtRule('@view-transition { navigation: auto }'), true);
  assert.equal(hasCrossDocAtRule('/* product css has none */'), false);
  assert.equal(hasCrossDocAtRule('@view-transition { navigation: none }'), false);
  // real B3 fixture form (CONTOUR-08 Y13b): trailing `;`, newlines, comments
  assert.equal(hasCrossDocAtRule('@view-transition { navigation: auto; }'), true);
  assert.equal(hasCrossDocAtRule('@view-transition {\n  /* gate */\n  navigation: auto;\n}'), true);
  // lookalike values must NOT match
  assert.equal(hasCrossDocAtRule('@view-transition { navigation: autoflow }'), false);
  assert.equal(hasCrossDocAtRule('@view-transition { navigation: auto-x }'), false);
});

test('combined gate: decision reasons are explicit', () => {
  const support = { startViewTransition: true, viewTransitionName: true };
  const registry = createNameRegistry();
  const base = { support, anchor: HTML, name: 'n1', registry, policyReduced: false, vtGate: false };
  assert.equal(vtPresentationAllowed(base).ok, true);
  assert.equal(vtPresentationAllowed({ ...base, anchor: SVG_G }).reason, 'anchor-not-capturable');
  assert.equal(vtPresentationAllowed({ ...base, policyReduced: true }).reason, 'reduced-motion');
  assert.equal(vtPresentationAllowed({ ...base, name: 'n1' }).reason, 'duplicate');
  assert.equal(vtPresentationAllowed({ ...base, name: 'n2', crossDocCss: 'none' }).reason, 'missing-cross-doc-at-rule');
  assert.equal(vtPresentationAllowed({ ...base, support: { startViewTransition: false, viewTransitionName: true } }).reason, 'vt-unsupported');
});

test('detectVT degrades gracefully without DOM', () => {
  const s = detectVT({});
  assert.equal(s.startViewTransition, false);
});
