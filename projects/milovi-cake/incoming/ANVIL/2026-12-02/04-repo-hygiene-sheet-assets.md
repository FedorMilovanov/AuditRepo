# 04 — Repository hygiene: 24 `sheet-*.png` design screenshots tracked at product repo root

Class: **research candidate**, repository hygiene only. **No production impact.**

## Facts (W2-source, `main@c02678ae`)

- `git ls-files` at repo root lists 24 files matching `sheet-*.png`
  (`sheet-4-r10-mobile-fixes.png` … `sheet-27-r44-menu.png`), total **18 688 KB** on disk
  (largest: `sheet-16-r19-hero.png` 2 084 KB, `sheet-20-r22-hero.png` 1 740 KB).
- `.gitignore` ignores `_shots/`, `qa-screens/`, `see_*.jpg`, `_review_screens/` — but **not**
  root-level `sheet-*.png`, which is why they stayed tracked.
- They look like design/review screenshots from rounds r10–r44 (names encode round numbers),
  i.e. working artifacts of past UI iterations, not site content: no HTML references them.
- **Deploy guard exists:** `scripts/build_pages_artifact.py:35`
  `ARTIFACT_EXCLUDE = re.compile(r'^sheet-[0-9a-z-]*\.png$')` and line 106 skips them when
  assembling the Pages payload, and `scripts/audit_pages_artifact.py` audits the payload.
  So `https://milovicake.ru/` does **not** serve them and page weight is unaffected.

## Cost that remains

- ~18.2 MB in every fresh clone and in Git history going forward; slows contributor clones and
  CI checkouts (CI checks out exact SHAs on many workflows), and blurs the line between site
  source and review artifacts that the repo itself draws elsewhere (`_shots/`, `qa-screens/`).
- Cleanup is a **Product-repo owner decision** (history rewrite vs. delete-forward); AuditRepo
  must not touch the product repo. Not a defect, not user-visible; proposed disposition:
  mention in the end-of-wave report as an optional owner housekeeping item, **no MASTER row**,
  **no intake duplication** of anything already tracked elsewhere.
- Cross-reference (wave 4): PROBIT #631 §1.5 independently catalogs a second unreferenced-asset
  family — 12 files / 962 KB under `img/` (mostly `meringue_roll*.avif` variants whose `<picture>`
  chains reference different webp fallbacks, plus `hero.jpg`, `bento_1-mobile.avif`) — and notes
  `scripts/audit.py` only prints a top-10 warn. Together with the `sheet-*.png` family this forms
  one owner housekeeping theme ("unreferenced shipped/source assets"), still **not** a defect row;
  ANVIL does not duplicate PROBIT's scan, only links the theme.

## Verification performed

- `git ls-files | grep -E '^sheet-.*\.png$'` → 24 entries; `du -ck` → 18 688 KB total.
- `grep -rn 'sheet-' --include='*.html' .` → the only HTML hits are unrelated UI class names
  (`fill-sheet-handle`, `fill-sheet-body`, `fill-sheet-tags`, … in `index.html`), i.e. **no
  page references any root `sheet-*.png` asset**.
- `build_pages_artifact.py` exclusion read and quoted above (line numbers at `c02678ae`).
