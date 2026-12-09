# System Themes — Milovi School

## Search ownership authority

The current root is not sitemap generation or page metadata. The recurring boundary is external ownership/permission authority between a healthy GitHub Pages site and Google Search Console.

## Visible label excluded from the accessible name

**Class:** WCAG 2.1 SC 2.5.3 Label in Name (Level A). A control's visible text is not contained in its accessible name because an `aria-label` overwrites the text with a verb phrase.

**Scope at `9a0b52e6` (current Product head, live `release.json` matches):**

| Control | Visible text | Accessible name | Routes | Source |
|---|---|---|---|---|
| Header search button | «Поиск ⌘K» | «Открыть поиск» | 164 | `src/components/Header.tsx:98-107` |
| Article copy-link button | «ссылка» | «Скопировать ссылку» | 158 | `src/components/ArticleView.tsx:875` |
| Canon act-transition links | «ACTE I / ACTE II / LA SIGNATURE ↓» | «Перейти к акту II: LA SIGNATURE» | 1 (2 nodes) | `src/components/CanonExperience.tsx:345` |
| Canon work cards | order number + title + subtitle | «Открыть разбор: Saint-Honoré» | 1 (15 nodes) | `src/components/CanonExperience.tsx:167` |

**Why it recurs rather than being a one-off:** the mechanism is a house style — name the control by its *action* («Открыть поиск», «Скопировать ссылку»). That is better for screen-reader users in isolation and worse for speech-input users, and nothing in the pipeline distinguishes the two cases.

**Why it survived review:** the axe rule `label-content-name-mismatch` carries the `wcag21a` tag, and the product's axe harness is both unwired and narrow (see `MS-A11Y-GATE-001` in `incoming/CINDER/2026-12-02/`). No layer compares a control's accessible name with its visible text.

**Class-level guard (proposed, not validated):** a rendered check over the control's **own** textual label only — excluding `aria-hidden` descendants and `<kbd>` — against the computed accessible name. A naive whole-subtree version produces 497 triggers across 168 routes; on the four routes where axe was also run it fires 23 against axe's 22, so its problem is scope and 480-trigger route duplication, **not** precision — an earlier "≈90% false positives" figure in this repo compared those 497 against 22 nodes from four routes and is retracted. It must still not be shipped as written.

**Status:** `systemic-root`, diagnosis only. **Not admitted to MASTER and no work unit opened** — the Product owner has not chosen between renaming the controls and front-loading the visible label. Evidence: `incoming/CINDER/2026-12-02/school-label-in-name-census.json`, `school-class-guard-census.json`, `school-axe-gate-blindness.json`.
