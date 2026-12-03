# PROBIT — Milovi School intake, 2026-12-02

| Field | Value |
|---|---|
| Project | milovi-school |
| Source repo | FedorMilovanov/Milovi_School |
| Agent | PROBIT (independent auditor) |
| Date | 2026-12-02 |
| Audited anchor | `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` |
| Live snapshot | `https://french.milovicake.ru/release.json` -> same SHA (production == audited anchor) |

Scope: read-only. The site could not be built (Node v22.22.3 vs `engines: >=22.23.4`; all five
CI workflows pin 22.23.4, so this is a sandbox limit, not a repo defect),
so all conclusions are source/static plus live-page reads. Findings are in `REPORT.md`.
No Product change and no provider write was made.

## Post-anchor recheck

`Milovi_School main` is still `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
(2026-11-28T10:11:07Z) — the School findings are at the current head, not a stale one.

## Waves 2–3 (2026-12-02, later in the same session)

- `WAVE2-depth-coverage.md` + no artefact — `scripts/audit_article_depth.py` reads only
  `src/data/articles.ts` (line 20), so its committed report measures **155 of 158** published
  pages. The three unmeasured ids are the two Canon dossiers and the history essay; readers are
  unaffected (`library.ts:84` appends 1 157/815-word editorial blocks, `readTime` is recomputed),
  but the gate's green line cannot be distinguished from a full-corpus pass.
- `WAVE3-accents.md` + `accent-census.json` — two orthographies inside one article:
  **1 004 accented vs 214 unaccented (17.6 %)** occurrences across 16 watched French terms;
  **28 articles contain both forms of the same term**; **19 of 20** citation lines naming a French
  term carry no diacritic at all. Proper names and brands are excluded from the claim.
- Product-clone state: `9a0b52e6` is authoritative and unchanged (Node 22.22.3 < `engines >=22.23.4`,
  so nothing was built). `scripts/audit_seo.py` was scoped read-only (~111 per-page checks against
  `dist/`) — not re-run here, so no claim is made about its result at this head.

## Wave 4 (2026-12-03) — the editorial gate's trusted-domain list

- `SCHOOL-WAVE4-editorial-gate.md` + `editorial-gate-census.json` — **new defect, gate design.**
  `scripts/audit_editorial_quality.py` reports «trusted domains used: **62**»; the corpus cites
  **88** distinct domains, and **26 (49 link instances, 42 articles) are unclassified**. The largest
  unlisted source is **Chef Simon, 20 citations**, which fits the site's own `/sources/` definition of
  a professional source («публикации признанных специалистов»). Decisive test: adding `chefsimon.com`
  to the set moves the metric **62 → 63** and changes nothing else, so the number describes the list,
  not the corpus.
- This wave **ran the product's own gates** for the first time: `audit_source_links.py` (0 weak of
  900), `audit_article_depth.py` (155/155 ok, mean 1 104 words), `audit_mixed_script.py` (0),
  `audit_content.py` (155 unique), `audit_editorial_quality.py` (0 issues). `audit_seo.py` needs
  `dist/` and the build is still blocked by Node 22.22.3 < `>=22.23.4` — all five CI workflows pin
  22.23.4, so this is an environment limit, not a repo defect.
- Re-derived and **not** re-reported: the 7 recipes without `sourceUrl`
  (`recipe-macarons-herme`, `recipe-croissant-poilane`, `recipe-eclairs-adam`, `recipe-opera-dalloyau`,
  `recipe-millefeuille-inverser`, `recipe-baba-rhum-alain-ducasse`, `recipe-tarte-citron-grolet`) —
  already in this intake's `REPORT.md`, which notes `articleOverrides.ts` supplies all seven and that
  the live pages render the source block.
- No network: `chefsimon.com` returns `000` here, so link rot was not tested — the finding is about
  classification only.
