# 68 CSS-правил, которые можно удалить без последствий

**Что это.** Полный список: классы, которые стоят **одиночным селектором**, нигде не назначаются в продукте (ни разметкой, ни рантаймом, ни сборкой), и **не являются предками живых правил**. Удаление блока ничего не сломает.

**Сколько.** 68 классов, 80 правил, **8925 байт** тел правил.

**Как получено.** `evidence/orphan-css-classes.py`, якорь Product `b3b054c31`. Воспроизводится одной командой:

```bash
PRODUCT_ROOT=/path/to/product python3 evidence/orphan-css-classes.py
```

**Чего в этом списке нет.** 171 остальных сироты (239 − 68): 15 — предки живых правил (удаление убьёт контекст потомка), 149 — мёртвые имена внутри **живых** групп (там удаляется имя, а не блок), 7 — члены `:is()`.

**15 исключённых как предки:** `.about-contacts`, `.article-topline`, `.astro-card`, `.astro-contact-grid`, `.astro-epigraph`, `.astro-link-list`, `.data-table`, `.gb-relations-panel__item--featured`, `.gbs2-page`, `.gbx-storymap__map`, `.quiz-progress-bar`, `.site-header`, `.timeline-list`, `.tldr-block`, `.tldr-list`

---

## `site.css` — 51 правил, 5053 b

- `.card-body` — 36 b
- `.fn-sheet` — 299 b
- `.fn-sheet-close` — 77 b
- `.fn-sheet-close` — 123 b
- `.fn-sheet-handle` — 104 b
- `.gbs2-ico-sun` — 12 b
- `.gbs2-peek-next` — 67 b
- `.gbs2-peek-prev` — 67 b
- `.gbx-jux__label` — 247 b
- `.gbx-jux__label--after` — 10 b
- `.gbx-jux__label--before` — 9 b
- `.gbx-storymap__list` — 16 b
- `.gbx-storymap__list` — 83 b
- `.meta-author` — 51 b
- `.meta-sep` — 23 b
- `.meta-tag` — 312 b
- `.msjline--right` — 51 b
- `.pt-0` — 13 b
- `.qbc-exclaim` — 356 b
- `.qbc-exclaim` — 54 b
- `.qbc-text` — 14 b
- `.qbc-text` — 149 b
- `.quiz-bonus-lock-desc` — 78 b
- `.quiz-bonus-lock-icon` — 32 b
- `.quiz-bonus-section` — 73 b
- `.quiz-bonus-unlock-desc` — 180 b
- `.quiz-bonus-unlock-title` — 105 b
- `.quiz-card` — 16 b
- `.quiz-score` — 49 b
- `.quiz-score-desc` — 226 b
- `.quiz-score-title` — 105 b
- `.quote-box--closing` — 58 b
- `.quote-box--closing` — 216 b
- `.reading-progress-bar` — 91 b
- `.resume-list-item-meta` — 77 b
- `.resume-list-item-progress` — 77 b
- `.resume-list-item-progress-fill` — 62 b
- `.resume-list-item-title` — 123 b
- `.section-title--spaced` — 15 b
- `.series-next-cta` — 259 b
- `.series-next-cta` — 107 b
- `.series-next-cta-wrap` — 50 b
- `.series-next-cta__action` — 105 b
- `.series-next-cta__desc` — 81 b
- `.series-next-cta__eyebrow` — 176 b
- `.series-next-cta__title` — 120 b
- `.site-desc-scope` — 68 b
- `.site-tagline` — 182 b
- `.sr-only-live` — 123 b
- `.sti-static` — 14 b
- `.summary-card__check` — 12 b

## `home.css` — 13 правил, 2210 b

- `.h-article-thumb--planned` — 327 b
- `.h-article-thumb--planned` — 284 b
- `.h-article-thumb--planned` — 147 b
- `.h-home-entry-strip` — 12 b
- `.h-home-entry-strip` — 322 b
- `.h-home-entry-strip__label` — 183 b
- `.h-home-entry-strip__link` — 380 b
- `.h-home-entry-strip__links` — 61 b
- `.h-phrase--greek` — 90 b
- `.h-phrase--greek` — 159 b
- `.h-phrase--hebrew` — 92 b
- `.h-phrase--latin` — 57 b
- `.h-sacred-ref-dot` — 96 b

## `global.css` — 7 правил, 641 b

- `.astro-accuracy-block` — 74 b
- `.astro-card-grid` — 105 b
- `.astro-contact-grid--compact` — 21 b
- `.astro-eyebrow` — 157 b
- `.astro-main--bare` — 142 b
- `.astro-page` — 80 b
- `.astro-page__header` — 62 b

## `relationship-panel.css` — 3 правил, 596 b

- `.gb-relations-panel__item` — 316 b
- `.gb-relations-panel__item` — 182 b
- `.gb-relations-panel__item` — 98 b

## `highlights-runtime.css` — 1 правил, 256 b

- `.gb-hl-more` — 256 b

## `mobile-hotfix.css` — 2 правил, 72 b

- `.h-wide-image` — 15 b
- `.series-content` — 57 b

## `floating-cluster.css` — 2 правил, 70 b

- `.roman-grid` — 35 b
- `.state-grid` — 35 b

## `note-registry.css` — 1 правил, 27 b

- `.gb-note-endnotes__back` — 27 b

---

**Проверка перед удалением.** После правки прогнать `verify-all.sh` — гейт должен сказать `control D — DRIFTED` (число изменилось) и `control H — OK`. Если `control H` сломался, значит удалён предок, и его надо вернуть.