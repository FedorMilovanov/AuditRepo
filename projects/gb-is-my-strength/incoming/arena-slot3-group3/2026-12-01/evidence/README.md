# Evidence — group 3 / slot 3 (2026-12-01)

Product anchor: `b3b054c`. Every script runs from the Product repo root
(`cd /home/user/product`); they read `dist/**` and `src/**` and mutate nothing.

| file | what it proves |
|---|---|
| `sp7.py` → `sp7.json` | **G3-01.** Walks all 114 `dist/**/index.html`. For each page carrying `SpeakableSpecification`, the embedded JSON-LD is parsed with `json.loads` and every `cssSelector` string is collected from **both** shapes that exist in this build: a node with `@type: SpeakableSpecification`, and a `speakable` object nested inside an Article/BlogPosting. Each selector is then resolved against the server HTML using an HTMLParser class/id/attribute set with `<script>`/`<style>` removed, so JSON-LD literals can never count as matches. Output: 53 schema routes, 199 declared selector instances, 38 routes with ≥1 dead selector, 44 dead instances. |
| `conv2.py` | **§3.1.** Per-route convergence of the *merged* editorial registry against `dist`, compared in Moscow time. Produces 78/78 agreement; the approved `peterburgskaya-liniya` record converges, so the earlier "divergence" was a UTC-vs-MSK artifact. |
| `edmeta.py` | Raw `data/editorial-metadata.json` (43 base records) vs `dist` date formats — shows why the base JSON is the wrong layer to audit. |
| `pf3.py` → `pf3.json` | **§2.** `data-pagefind-body` word coverage over the 104 indexed routes, skipping `hidden`/`aria-hidden`/`sr-only`/`script`/`style`. Median 0.933; low outliers are intentional catalog stubs. |
| `check.py`, `check2.py`, `full.py`, `scripture-pass2-summary.json` | **§2.** Three independent scripture passes against `data/bible/public-domain-russyn.json`. 0 misquotes. |
| `card.py` → `cardinality.json` | **§2/§3.** Ordinal-cardinality heuristic: 50 claims, 18 checkable, 7 flags, all false positives. |
| `wpm.json`, `slot3.json` | **§3.5.** Visible-word reading speed for slot 3 — spread **69.9–287.4 wpm (×4.11)** over the 10 group routes that carry both a word count and minutes, not filable without a documented standard. **Known trap in this file:** `wpm.json` also stores `dzhon-gill-spravochnik` as `3178 words / 8 min = 397.2 wpm`, because it divides by the **disputed byline value**. Using the canonical 15 minutes it is 211.9 wpm. That route is G3-02 itself, so its stored rate is an artifact of the defect, not evidence about pacing, and it is deliberately excluded from the 69.9–287.4 range. Anyone filtering `wpm.json` by slug rather than by population will pick it up and get a 397.2 maximum. |

## Superseded scanners (deleted, kept here as a warning)

Two earlier versions of the G3-01 scan produced **wrong** numbers and must not be
reconstructed:

1. A regex of the form `"cssSelector"\s*:\s*(\[[^\]]*\])` stops at the `]` inside the
   selector literal `"[data-speakable]"`, so it silently truncated every authored list
   before its last element. It reported 6 distinct list shapes and 42 dead instances.
2. A JSON walk that collected through both the `@type` node and the parent's `speakable`
   key double-counted every list, reporting 88 dead instances.

`sp7.py` fixes both: real JSON parsing, a single `return` after the first `take()` so each
declaration is read once, and both storage shapes covered. All figures in `REPORT.md`
come from `sp7.py`.
