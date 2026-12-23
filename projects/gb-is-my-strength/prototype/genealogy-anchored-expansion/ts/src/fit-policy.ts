// Fit-floor composition policy — reaction to RISMER проход 12 (#2536, 2026-12-17).
//
// Owner direction §4.1 (docs/GENEALOGY-DEVELOPMENT.md): «микроразмеры текста не
// являются целевым дизайном», «Desktop, мобильный и короткий landscape —
// осмысленные композиции, не уменьшенная копия».
//
// Contract: a viewport mismatch must NEVER be solved by shrinking the whole
// scene below a readability floor. If whole-scene fit would render text (or
// anchor cards) under their floors, the caller must switch composition —
// sectioned/scrollable canvas at floor scale — instead of shrinking. This is
// the exact failure mode measured at 1024×768 after the rail-threshold change
// (fit scale 0.4151, names 8px, 28/28 fan leaves under 36px) and at 844×390
// L1 (matrix 0.28, names 5px «уменьшенная копия»).
import type { Viewport } from './camera.js';

export interface WorldBox { w: number; h: number }

export interface FitFloor {
  /** Rendered text height (px) at scene scale 1. */
  designTextPx: number;
  /** Readability floor for rendered text (px). §4.1: micro text is not the design. */
  minTextPx: number;
  /** Rendered anchor-card height (px) at scale 1; optional second floor. */
  designCardPx?: number;
  minCardPx?: number;
}

export interface FitRequest {
  viewport: Viewport;
  world: WorldBox;
  floor: FitFloor;
}

export type FitDecision =
  | { mode: 'fit'; scale: number; textPx: number; cardPx: number | null }
  | {
      mode: 'section';
      scale: number;
      textPx: number;
      cardPx: number | null;
      bands: { x: number; y: number };
      reason: 'text-floor' | 'card-floor';
    };

/** Meet-fit scale of the whole world into the viewport (fitBounds semantics). */
export function fitScale(viewport: Viewport, world: WorldBox): number {
  return Math.min(viewport.w / world.w, viewport.h / world.h);
}

/**
 * Whole-scene fit if (and only if) every readability floor holds at the fit
 * scale; otherwise 'section' — hold the smallest scale that satisfies the
 * floors and cover the world with viewport bands (scroll/sectioning plan).
 */
export function fitOrSection(req: FitRequest): FitDecision {
  const s = fitScale(req.viewport, req.world);
  const textPx = req.floor.designTextPx * s;
  const cardPx = req.floor.designCardPx != null ? req.floor.designCardPx * s : null;
  const textBad = textPx < req.floor.minTextPx;
  const cardBad =
    cardPx != null && req.floor.minCardPx != null && cardPx < req.floor.minCardPx;
  if (!textBad && !cardBad) {
    return { mode: 'fit', scale: s, textPx, cardPx };
  }
  let need = req.floor.minTextPx / req.floor.designTextPx;
  if (req.floor.designCardPx != null && req.floor.minCardPx != null) {
    need = Math.max(need, req.floor.minCardPx / req.floor.designCardPx);
  }
  return {
    mode: 'section',
    scale: need,
    textPx: req.floor.designTextPx * need,
    cardPx: req.floor.designCardPx != null ? req.floor.designCardPx * need : null,
    bands: {
      x: Math.ceil((req.world.w * need) / req.viewport.w),
      y: Math.ceil((req.world.h * need) / req.viewport.h),
    },
    // text is the §4.1 anchor: when both floors fail, report 'text-floor'
    reason: textBad ? 'text-floor' : 'card-floor',
  };
}

/**
 * L0↔L1 scale coherence: an anchored level change whose scale ratio exceeds
 * maxRatio reads as a camera discontinuity (measured: L0 1.08 vs L1 0.28 in
 * the same 844×390 viewport — 3.9× «уменьшенная копия»). Pure measurement.
 */
export function scaleCoherence(
  kA: number,
  kB: number,
  maxRatio = 2,
): { ratio: number; coherent: boolean } {
  const lo = Math.min(kA, kB);
  const hi = Math.max(kA, kB);
  const ratio = lo > 0 ? hi / lo : Infinity;
  return { ratio, coherent: ratio <= maxRatio };
}
