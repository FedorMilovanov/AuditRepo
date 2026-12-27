import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import './poem-spring-easing.css';
import './interactive-poem-text.css';

/*
 * CSS-driven word-by-word reading effect (prototype v2).
 *
 * Same two-plane structure as InteractivePoemText:
 *  - canonical layer: the real poem text for selection, copy, find-in-page and
 *    assistive technology; it also receives pointer hit-testing.
 *  - visual layer: aria-hidden spans, presentation only.
 *
 * What changed for performance:
 *  - No React state per pointer move. Hover, focus, neighbour and read marks are
 *    class toggles applied directly to the handful of affected word elements.
 *  - One delegated pointer handler on the root instead of two handlers per word.
 *  - No framer-motion per word; the spring curves are CSS linear() easings generated
 *    from the same equation (poem-spring-easing.css).
 *  - Colour and glow are drawn in two ink layers (::before for read, ::after for hover/focus)
 *    whose opacity is transitioned; opacity and transform are compositor-only, so sweeping
 *    the pointer across a poem does not start dozens of paint-bound colour transitions.
 */

const DWELL_MS = 650;
const RETURN_MS = 720;
const NEIGHBOR_SHIFT_PX = 7;

type Timer = ReturnType<typeof setTimeout>;

function keyOf(el: Element | null): string | null {
  const word = el?.closest<HTMLElement>('[data-poem-canonical-word]');
  return word?.dataset.pw ?? null;
}

export default function InteractivePoemTextCss({ text, poemId }: { text: string; poemId: string }) {
  const lines = useMemo(() => text.split('\n').map((line) => line.split(/(\s+)/u)), [text]);
  const rootRef = useRef<HTMLDivElement>(null);
  const visualByKey = useRef<Map<string, HTMLElement>>(new Map());
  const hoverKey = useRef<string | null>(null);
  const focusKey = useRef<string | null>(null);
  const nearKeys = useRef<string[]>([]);
  const dwellTimer = useRef<Timer | null>(null);
  const returnTimers = useRef<Map<string, Timer>>(new Map());

  // Index the visual word elements once per text (keys are "line-index").
  useLayoutEffect(() => {
    const map = new Map<string, HTMLElement>();
    rootRef.current?.querySelectorAll<HTMLElement>('[data-pw-visual]').forEach((el) => {
      map.set(el.dataset.pwVisual as string, el);
    });
    visualByKey.current = map;
  }, [text]);

  const el = useCallback((key: string | null) => (key ? visualByKey.current.get(key) ?? null : null), []);

  const clearNear = useCallback(() => {
    for (const key of nearKeys.current) {
      const node = el(key);
      if (node) {
        node.classList.remove('is-near');
        node.style.removeProperty('--nx');
      }
    }
    nearKeys.current = [];
  }, [el]);

  const endInteraction = useCallback(() => {
    if (dwellTimer.current) clearTimeout(dwellTimer.current);
    dwellTimer.current = null;
    const root = rootRef.current;
    const previous = hoverKey.current;
    const focused = focusKey.current;
    clearNear();
    root?.classList.remove('is-focusing');
    if (focused) el(focused)?.classList.remove('is-focus');
    if (previous) {
      const node = el(previous);
      node?.classList.remove('is-hover');
      node?.classList.remove('is-focus');
      if (node) {
        node.classList.add('is-return');
        const existing = returnTimers.current.get(previous);
        if (existing) clearTimeout(existing);
        returnTimers.current.set(
          previous,
          setTimeout(() => {
            node.classList.remove('is-return');
            returnTimers.current.delete(previous);
          }, RETURN_MS),
        );
      }
    }
    hoverKey.current = null;
    focusKey.current = null;
  }, [clearNear, el]);

  const startInteraction = useCallback(
    (key: string) => {
      if (hoverKey.current === key) return;
      endInteraction();
      hoverKey.current = key;
      const node = el(key);
      if (!node) return;
      const pending = returnTimers.current.get(key);
      if (pending) {
        clearTimeout(pending);
        returnTimers.current.delete(key);
      }
      node.classList.remove('is-return');
      node.classList.add('is-hover', 'is-read');

      // Neighbours on the same line, only while nothing is focused yet.
      const [lineStr, idxStr] = key.split('-');
      const idx = Number(idxStr);
      for (const delta of [-1, 1]) {
        const neighborKey = `${lineStr}-${idx + delta}`;
        const neighbor = el(neighborKey);
        if (!neighbor) continue;
        // Original: direction is "toward the hovered word" shift of 7px.
        neighbor.style.setProperty('--nx', `${(delta === 1 ? 1 : -1) * NEIGHBOR_SHIFT_PX}px`);
        neighbor.classList.add('is-near');
        nearKeys.current.push(neighborKey);
      }

      dwellTimer.current = setTimeout(() => {
        if (hoverKey.current !== key) return;
        clearNear();
        node.classList.remove('is-hover');
        node.classList.add('is-focus');
        focusKey.current = key;
        rootRef.current?.classList.add('is-focusing');
      }, DWELL_MS);
    },
    [clearNear, el, endInteraction],
  );

  // Delegated pointer handling: one listener on the root for the whole poem.
  const onPointerOver = (event: React.PointerEvent<HTMLDivElement>) => {
    const key = keyOf(event.target as Element);
    if (key) startInteraction(key);
  };
  const onPointerOut = (event: React.PointerEvent<HTMLDivElement>) => {
    const next = keyOf(event.relatedTarget as Element | null);
    if (next === null) endInteraction();
  };

  useEffect(() => {
    return () => {
      if (dwellTimer.current) clearTimeout(dwellTimer.current);
      returnTimers.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-poem-text
      data-poem-id={poemId}
      data-reader="css"
      className="ipt-root theme-dark-island poem-reader-surface relative mb-12 overflow-hidden rounded-[2rem] border border-luxury-gold/5 px-4 py-8 text-2xl leading-[2] tracking-wide shadow-inner sm:px-8 md:px-12"
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      <div className="grid whitespace-pre-wrap">
        <span
          data-poem-canonical
          data-reading-flow={`poem-${poemId}`}
          className="pointer-events-auto relative z-0 col-start-1 row-start-1 block min-w-0 whitespace-pre-wrap text-transparent selection:bg-luxury-gold/35 selection:text-transparent"
          style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
        >
          {lines.map((tokens, lineIdx) => {
            let wordIdx = 0;
            return (
              <span key={lineIdx}>
                {lineIdx > 0 ? '\n' : ''}
                {tokens.map((token, tokenIdx) => {
                  if (token === '' || /^\s+$/u.test(token)) return token;
                  const key = `${lineIdx}-${wordIdx++}`;
                  return (
                    <span
                      key={`${tokenIdx}-${token}`}
                      data-poem-canonical-word
                      data-pw={key}
                      className="inline-block max-w-full break-words cursor-text text-transparent"
                    >
                      {token}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </span>

        <div
          data-poem-visual
          aria-hidden="true"
          style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
          className="pointer-events-none relative z-10 col-start-1 row-start-1 min-w-0"
        >
          {lines.map((tokens, lineIdx) => {
            let nextWordIdx = 0;
            return (
              <div key={lineIdx} className="inline">
                {lineIdx > 0 ? '\n' : ''}
                {tokens.map((word, tokenIdx) => {
                  if (word === '' || /^\s+$/u.test(word)) return word;
                  const key = `${lineIdx}-${nextWordIdx++}`;
                  return (
                    <span key={`${tokenIdx}-${word}`} data-pw-visual={key} data-ink={word} className="pw">
                      {word}
                      <span className="pw-rule" />
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.03),transparent_70%)]" />
    </div>
  );
}
