# Evidence — group 3 / slot 3 (2026-12-01)

Product anchor: `b3b054c`. All scripts run from the Product repo root.
Scripts read `dist/**` and `src/**`; nothing here mutates Product.

| file | what it proves |
|---|---|
| `sp4.py` → `sp4.json` | **G3-01.** Walks all 114 `dist/**/index.html`, extracts every `SpeakableSpecification.cssSelector`, resolves each selector against server HTML using an HTMLParser class/id/attribute set (JSON-LD literals excluded). Output: 53 schema routes, 38 with >=1 dead selector, 42 dead instances. |
| `speak.py` → `speak.json` | First coarse scan (inline `class="…"` string search). Also superseded by `sp4.py`. |
| `conv2.py` | **§3.1.** Per-route convergence of the merged editorial registry against `dist`, in Moscow time. Produces 78/78 agreement (the approved `peterburgskaya-liniya` record converges; the earlier "divergence" was a UTC-vs-MSK artifact). |
| `edmeta.py` | Raw `data/editorial-metadata.json` (43 base records) vs `dist` date formats. Shows why the base JSON is the wrong layer to audit. |
| `pf3.py` → `pf3.json` | **§2.** `data-pagefind-body` word coverage over the 104 indexed routes, skipping `hidden`/`aria-hidden`/`sr-only`/`script`/`style`. Median 0.933; low outliers are intentional catalog stubs. |
| `check.py`, `check2.py`, `full.py`, `scripture-pass2-summary.json` | **§2.** Three independent scripture passes against `data/bible/public-domain-russyn.json`. 0 misquotes. |
| `card.py` → `cardinality.json` | **§2/§3.** Ordinal-cardinality heuristic: 50 claims, 18 checkable, 7 flags, all false positives. |
| `wpm.json`, `slot3.json` | **§3.5.** Visible-word reading speed for slot 3; spread 69.9–287.4 wpm, not filable without a documented standard. |
