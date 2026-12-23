// Focus-return / context-restore contract — GRANDMASTER wave 25 (mandate A).
//
// Encodes the measured G09 behaviours this lab has been collecting evidence on:
//   - RISMER проход 13 (#2536): L1 → L2 → Escape restores scene `l1-tribes-12`,
//     camera byte-exact (`translate(-60,6)` → `translate(-60,6)`; mobile
//     `translate(0,-395)` → `translate(0,-395)`), focus lands on opener `reuben`;
//   - wave-15 product-compat: Back-restore 0px, focus on opener;
//   - wave-24 runtime: Escape from search returns to l0 and closes the list.
// A scenario descriptor in → named violations out. Renderer-agnostic: the
// caller supplies ids, camera snapshots and where focus actually landed.

export interface FocusReturnScenario {
  /** id of the element that opened the overlay/inspection (opener). */
  openerId: string | null;
  /** element id that actually holds focus after close (null = lost). */
  focusAfterClose: string | null;
  /** camera snapshot before the transition (opaque string, byte-compared). */
  cameraBefore: string | null;
  /** camera snapshot after the transition. */
  cameraAfter: string | null;
  /** scene id before / after (e.g. 'l1-tribes-12'); must survive Back. */
  sceneBefore: string | null;
  sceneAfter: string | null;
  /** Escape must close the innermost layer (never be swallowed). */
  escapeCloses: boolean;
  /** focus must never fall to <body> / null after any transition. */
  focusLostToBody: boolean;
  /** Back/popstate (history) must restore level + camera + focus. */
  historyRestores: boolean;
}

export interface FocusReturnCheck {
  ok: boolean;
  violations: string[];
}

export function checkFocusReturn(s: FocusReturnScenario): FocusReturnCheck {
  const violations: string[] = [];
  if (s.openerId == null) violations.push('opener[id]-missing');
  if (s.focusLostToBody || s.focusAfterClose == null) violations.push('focus-lost-to-body');
  else if (s.openerId != null && s.focusAfterClose !== s.openerId) {
    violations.push('focus!=opener');
  }
  if (s.cameraBefore == null || s.cameraAfter == null) violations.push('camera-snapshot-missing');
  else if (s.cameraBefore !== s.cameraAfter) violations.push('camera-not-preserved');
  if (s.sceneBefore == null || s.sceneAfter == null) violations.push('scene-snapshot-missing');
  else if (s.sceneBefore !== s.sceneAfter) violations.push('scene-not-preserved');
  if (!s.escapeCloses) violations.push('escape-swallowed');
  if (!s.historyRestores) violations.push('history-back-does-not-restore');
  return { ok: violations.length === 0, violations };
}
