/**
 * vt-safety.ts — portable View-Transition safety helpers (GOLD-1 probes).
 *
 * Derived from the Chromium 153.0.8010.0 runtime probes committed as
 * evidence/vt-probe-results.json (+ diagnostics) and evidence/nav-probe*.json
 * (cross-document matrix A/B3/C/D/E, second-harness replication
 * evidence/vt-nav-probe-replication.json). Chromium-only claim boundary:
 * Firefox/WebKit NOT_TESTED in this environment.
 *
 * Zero dependencies; DOM-touching calls degrade gracefully in Node so the
 * module is unit-testable headlessly.
 */

export interface VTSupport {
  startViewTransition: boolean;
  viewTransitionName: boolean;
}

/** Feature detect (no polyfill exists — modern-web-guidance). */
export function detectVT(doc?: { startViewTransition?: unknown }): VTSupport {
  const d = doc ?? (globalThis as { document?: { startViewTransition?: unknown } }).document;
  return {
    startViewTransition: typeof d?.startViewTransition === "function",
    viewTransitionName:
      typeof CSS !== "undefined" && CSS.supports
        ? CSS.supports("view-transition-name", "none")
        : false,
  };
}

export interface NameClaim {
  ok: boolean;
  reason?: "duplicate" | "not-claimed";
}

/**
 * Duplicate `view-transition-name` → the WHOLE transition is skipped and
 * ready() rejects (probe T4: pairSkipped=true). Registry lets callers claim
 * names up front instead of failing silently at transition time.
 */
export function createNameRegistry(): {
  claim(name: string): NameClaim;
  release(name: string): boolean;
  size(): number;
} {
  const held = new Set<string>();
  return {
    claim(name) {
      if (held.has(name)) return { ok: false, reason: "duplicate" };
      held.add(name);
      return { ok: true };
    },
    release(name) {
      return held.delete(name);
    },
    size() {
      return held.size;
    },
  };
}

export interface ElementLike {
  tagName: string;
  namespaceURI?: string | null;
}

/**
 * Capture boundary (probe T1/T2/T3): only elements with a rendered CSS
 * principal box get `::view-transition-group` — HTML elements, the `<svg>`
 * root itself, and HTML inside `<foreignObject>`. SVG-internal nodes
 * (`<g>`, `<rect>`, `<path>`, `<text>`, …) are NOT captured as pairs:
 * animatedTransform=none mid-transition. Anchor motion for VT must live in
 * HTML boxes; SVG-internal motion → FLIP (REPORT §3.6/§7.1).
 */
export function isCapturableBox(el: ElementLike): boolean {
  const tag = el.tagName.toUpperCase();
  const ns = el.namespaceURI ?? null;
  if (ns === "http://www.w3.org/1999/xhtml" || ns === null) {
    // HTML (or HTML-like): has a principal box
    if (tag === "SVG") return true; // foreignObject content — HTML path
    return true;
  }
  if (ns === "http://www.w3.org/2000/svg") {
    return tag === "SVG"; // svg root only; g/rect/path/text/... excluded
  }
  return false;
}

/**
 * Reduced motion: the PLATFORM does not disable View Transitions
 * (probe T5a/T5b: animations present under prefers-reduced-motion; the
 * product's own guard also survives). Callers must gate explicitly:
 *   if (!opts.allowMotion && prefersReducedMotion()) → snap, no transition.
 * Matcher is injectable for headless tests; default reads matchMedia.
 */
export function prefersReducedMotion(
  matcher?: (query: string) => boolean,
): boolean {
  if (matcher) return matcher("(prefers-reduced-motion: reduce)");
  const mm = (globalThis as { matchMedia?: (q: string) => boolean }).matchMedia;
  return typeof mm === "function" ? mm("(prefers-reduced-motion: reduce)") : false;
}

/**
 * Cross-document opt-in: the transition runs only when BOTH documents carry
 * `@view-transition { navigation: auto }` (matrix: rule missing on either
 * side → avt=false (cases A, D); rule on source only → startViewTransition
 * aborts with "ViewTransition opt-in disabled" (case E); both → works
 * (B3, C)). Site.css/enhancements.js currently ship NO at-rule → the
 * product's link-fade pattern is a no-op (H-VT-NAV CONFIRMED).
 */
export function hasCrossDocAtRule(styleText: string): boolean {
  return /@view-transition\s*\{[^}]*navigation\s*:\s*auto[^}]*\}/.test(styleText);
}

/** Result of evaluating a document for cross-doc participation. */
export interface CrossDocStatus {
  participates: boolean;
  reason: "at-rule-present" | "at-rule-missing";
}

export function evaluateCrossDoc(styleText: string): CrossDocStatus {
  return hasCrossDocAtRule(styleText)
    ? { participates: true, reason: "at-rule-present" }
    : { participates: false, reason: "at-rule-missing" };
}

/**
 * Interruption (probe T6): a new startViewTransition settles the old one —
 * no manual cancel is required; calling old transition's finished after
 * interrupt still resolves (settledOldPromise). Kept as documented rule.
 */
export const INTERRUPTION_RULE =
  "new startViewTransition() settles the previous transition; no manual cancel needed";
