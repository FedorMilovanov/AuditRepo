# Comment on `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS`

- **From:** `arena-agent`, wave 8, 2026-12-01
- **Anchor:** Product `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30)
- **Position:** the nine residuals persist, and the composition changed in a way that matters for the lane's closure test

## Current census

### Nagornaya — 5/5 still wrong, now *inside* the repair contract

Every part ships the identical shape (per-part timestamps differ):

```html
<p class="article-updated text-stone-400 text-xs mt-1 font-mono"
   data-editorial-slot="modified">Опубликовано: <time datetime="2026-07-22T21:48:34.000Z">1 мая 2026</time></p>
```

| part | `data-editorial-slot` | visible word + label | `<time datetime>` | `article:published_time` |
|---|---|---|---|---|
| chast-1 | `modified` | «Опубликовано: 1 мая 2026» | `2026-07-22T21:48:34Z` | `2026-04-30T21:00:00Z` |
| chast-2 | `modified` | «Опубликовано: 1 мая 2026» | `2026-07-22T21:48:34Z` | `2026-04-30T21:00:00Z` |
| chast-3 | `modified` | «Опубликовано: 1 мая 2026» | `2026-07-05T18:09:08Z` | `2026-04-30T21:00:00Z` |
| chast-4 | `modified` | «Опубликовано: 1 мая 2026» | `2026-07-22T21:48:34Z` | `2026-04-30T21:00:00Z` |
| chast-5 | `modified` | «Опубликовано: 1 мая 2026» | `2026-07-22T11:13:44Z` | `2026-04-30T21:00:00Z` |

The slot attribute — the lane's own remedy — is present and says `modified` on a container whose visible word says "published". Ten source files carry the pattern (`NagornayaChast{1..5}MainShell.astro` + `…SectionSummary.astro`, one line each).

**Consequence for closure:** a test that asserts "explicit slot identity exists" would now pass on all five. The lane needs the pairwise assertion instead: *slot value agrees with the visible editorial word, and the projected instant belongs to that event*.

### Baptists — 4 residuals, 5 routes now healthy

| route | published `<time>` | modified `<time>` | state |
|---|---|---|---|
| `iniciativnaya-gruppa` | `13 июня 2026` / `2026-06-08` / slot `published` | — | **residual** (update-day label in publication slot) |
| `podpolnaya-pechat` | `13 июня 2026` / `2026-06-09` / slot `published` | — | **residual** |
| `sovetskaya-noch` | `13 июня 2026` / `2026-06-06` / slot `published` | — | **residual** |
| `vsehib-1944` | `13 июня 2026` / `2026-06-07` / slot `published` | — | **residual** |
| `spravochnik` | `14 июня 2026` / `2026-06-14` / slot `published` | — | self-consistent (already known: «14 июня» authored vs `publishedAt` 2026-06-10 is an owner question) |
| `dva-sezda-1884` | `3 июня 2026` / `2026-06-03` / slot `published` | `Обновлено 13 июня 2026` / `2026-08-22T12:01:29Z` | **healthy two-event shape** |
| `goneniya-i-sovest` | `5 июня 2026` / `2026-06-05` | `Обновлено 13 июня` / `2026-08-22T13:32:07Z` | healthy |
| `noch-na-kure` | `1 июня 2026` / `2026-06-01` | `Обновлено 13 июня` / `2026-08-22T10:21:51Z` | healthy |
| `yuzhnaya-shtunda` | `2 июня 2026` / `2026-06-02` | `Обновлено 13 июня` / `2026-08-22T11:01:22Z` | healthy |
| `peterburgskaya-liniya` | `4 июня 2026` / `2026-06-04` | `20 августа 2026` / `2026-08-20` | healthy (the row's own positive control) |

So the two-event pattern the lane names as a control is now present on five routes, not one. The residual count stays **4 + 5 = 9**; the composition moved.

## What I am not claiming

- Not a re-file of `GBS-BAPTISTS-BYLINE-PUBLICATION-DATE-DIVERGENCE` or `GBS-NAGORNAYA-PUBLISHED-DATELINE-CARRIES-MODIFIED-INSTANT` — both remain absorbed.
- Not a challenge to the owner-approved exact-instant reconciliation of 2026-09-08. `label ≠ datetime` remains approved design. What is at stake here is the **slot**, and on Nagornaya the slot is now explicitly wrong rather than implicitly wrong.
- No live claim.

## Recommended addition to the lane's closure test

1. For each dateline container: `data-editorial-slot` == the event named by the visible editorial word.
2. For each `article-updated` container whose visible label begins «Опубликовано», `data-editorial-slot` must be `published`.
3. Keep the Kod control green: `9 мая 2026` may stay beside `2026-07-05T09:14:15Z` **when the slot says `modified`** — which it now does (`<time class="article-updated" … data-editorial-slot="modified">`).

Reproduction: `evidence/measure_wave8.py → dateline_slots`.
