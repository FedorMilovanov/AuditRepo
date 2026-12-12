// View Transition — OPTIONAL presentation layer (never the base driver).
// Guards derived from CONTOUR-08's Chromium 153.0.8010.0 runtime probes
// (T1–T6, cross-doc matrix A/B3/D/E; their portable module vt-safety.ts,
// AuditRepo branch arena/08a46aa2) and verified here by motion-compat Y4–Y6/Y8.
// Chromium-only claim boundary: Firefox/WebKit NOT_TESTED in that environment.
// All logic is pure/injected — unit-testable headlessly.

export interface VTSupport {
  startViewTransition: boolean;
  viewTransitionName: boolean;
}

/** Feature detect (no polyfill exists — modern-web-guidance). */
export function detectVT(doc?: { startViewTransition?: unknown }): VTSupport {
  const d = doc ?? (globalThis as { document?: { startViewTransition?: unknown } }).document;
  return {
    startViewTransition: typeof d?.startViewTransition === 'function',
    viewTransitionName:
      typeof CSS !== 'undefined' && (CSS as { supports?: (t: string, v: string) => boolean }).supports
        ? (CSS as unknown as { supports: (t: string, v: string) => boolean }).supports('view-transition-name', 'none')
        : false,
  };
}

export interface NameClaim { ok: boolean; reason?: 'duplicate' | 'not-claimed' }

/**
 * Duplicate `view-transition-name` → the WHOLE transition is skipped and
 * ready() rejects (probe T4). The registry lets callers claim names up front;
 * a duplicate must abort the entire transition, not degrade it.
 */
export function createNameRegistry() {
  const held = new Set<string>();
  return {
    claim(name: string): NameClaim {
      if (held.has(name)) return { ok: false, reason: 'duplicate' };
      held.add(name);
      return { ok: true };
    },
    release(name: string): NameClaim {
      if (!held.has(name)) return { ok: false, reason: 'not-claimed' };
      held.delete(name);
      return { ok: true };
    },
    get size(): number { return held.size; },
  };
}

export interface BoxLike { tagName: string; namespaceURI?: string | null }

/**
 * Capture boundary (probes T1–T3): View Transition snapshots rendered CSS
 * boxes only. HTML elements and the svg-root are capturable; SVG-internal
 * nodes (`<g>`, `<rect>`, …) are NOT — for SVG geometry use the explicit
 * driver (see README decision table).
 */
export function isCapturableBox(el: BoxLike): boolean {
  const ns = el.namespaceURI ?? 'http://www.w3.org/1999/xhtml';
  if (ns === 'http://www.w3.org/2000/svg') return el.tagName.toLowerCase() === 'svg';
  return true;
}

/**
 * Y4 (probe T5a/T5b): the VT platform does NOT gate animations under
 * prefers-reduced-motion — the reduced gate is REQUIRED for BOTH drivers:
 *   reduced = policy.reduced || vtGate
 */
export function prefersReducedMotion(matcher?: () => boolean): boolean {
  if (matcher) return matcher();
  const mm = (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia;
  return typeof mm === 'function' ? mm.call(globalThis, '(prefers-reduced-motion: reduce)').matches : false;
}

export function effectiveReduced(policyReduced: boolean, vtGate: boolean): boolean {
  return policyReduced || vtGate;
}

/** Y6 (probe T6): VT settles an interrupted old transition itself — no manual
 *  cancel; the explicit driver keeps the same token guard (cancelAll/isLive). */
export const INTERRUPTION_RULE = 'a new view transition settles the previous one (probe T6); keep one token guard for both drivers';

/** Y8 (cross-doc matrix): required in BOTH documents, page-1 alone is a no-op.
 *  Regex-level check: tolerates `;`, newlines and comments inside the block
 *  (real B3 fixture `@view-transition { navigation: auto; }` works in Chromium 153
 *  runtime probes — defect reported by CONTOUR-08 suite Y13b, fixed here). */
export function hasCrossDocAtRule(css: string): boolean {
  return /@view-transition\s*\{[^}]*navigation\s*:\s*auto(?![\w-])[^}]*\}/.test(css);
}

export interface VTDecision { ok: boolean; reason?: string }

/** Combined gate: may the VT presentation layer run for this anchor/name? */
export function vtPresentationAllowed(o: {
  support: VTSupport; anchor: BoxLike; name: string;
  registry: ReturnType<typeof createNameRegistry>;
  policyReduced: boolean; vtGate: boolean; crossDocCss?: string;
}): VTDecision {
  if (!o.support.startViewTransition || !o.support.viewTransitionName)
    return { ok: false, reason: 'vt-unsupported' };
  if (effectiveReduced(o.policyReduced, o.vtGate))
    return { ok: false, reason: 'reduced-motion' };
  if (!isCapturableBox(o.anchor)) return { ok: false, reason: 'anchor-not-capturable' };
  const claim = o.registry.claim(o.name);
  if (!claim.ok) return { ok: false, reason: claim.reason };
  if (o.crossDocCss !== undefined && !hasCrossDocAtRule(o.crossDocCss))
    return { ok: false, reason: 'missing-cross-doc-at-rule' };
  return { ok: true };
}
