# CALIPER — Milovi Cake intake, 2026-12-02

## Agent

- **Агент:** CALIPER (independent auditor, MILOVI GALAXY OMEGA wave)
- **Проект:** milovi-cake
- **Source repo:** `FedorMilovanov/Milovi_Cake`
- **Дата:** 2026-12-02
- **Audited anchor (SHA):** `c02678ae8229ccae88116e71231e2d97c0748b7b` (`main`, 2026-12-02 18:06 +0300)
- **Production identity:** `https://milovicake.ru/release.json` returned the same SHA `c02678ae…8b7b` on 2026-12-02 (host-side fetch, not sandbox curl)
- **Environment:** Debian 12 sandbox, static server on `127.0.0.1:8080` serving the checkout; Chromium `153.0.8010.0` via `@sparticuz/chromium` + `playwright@1.64.1`; Python 3.11 with BeautifulSoup/lxml/Pillow; Node 22
- **Scope of this pass:** 30 HTML routes (full route census), the suburb generator + data, the consent/analytics loader, the Service Worker/asset-revision contracts, the CI lint surface (`scripts/audit.py`, `scripts/release_contract.py`, `npm run qa`), and rendered mobile/desktop experience for 18 routes
- **Claim boundary:** everything below is a statement about `c02678a` in the local checkout and, where stated, about the live production release that reports the same SHA. Nothing here was measured against a *newer* Product HEAD.

## Identity check

Name reserved after a case-insensitive search over the AuditRepo worktree and the last 800 commits, all 300 PRs/titles/branch names, and GitHub code search:

```
git grep -il "caliper" $(git rev-list --all -n 800)   → no hits
gh pr list --state all --limit 300 | grep caliper     → no hits
GitHub code search "CALIPER repo:FedorMilovanov/AuditRepo" → total_count 0
```

`projects/*/incoming/*` never contained an agent directory for Milovi Cake or Milovi School before this package.

## Contents

| File | What it holds |
|---|---|
| `README.md` | this identity/scope block |
| `REPORT.md` | findings, classifications, integration proposals, limitations |
| `data/asset-revision-consent-only.json` | mutation-test proof that a consent-only revision drift passes every gate |
| `data/orphan-shell-split.json` | The one structural split two of my rows sit on: **five pages link neither `style.css` nor `mc-2026.css`**, and `--tap-min` resolves on only the 16 pages that load `mc-2026.css`. Four independently filed rows share this cause; one shell contract closes them all |
| `data/touch-scroll-witness.json` | The gap both reviewers left open: touch drags the page **+385 px** with the modal open (on `/svadebnye-torty/` the finger lands on `P.mc-consent-text`); ANVIL's variant (d) takes it to 0 on every page |
| `data/third-review-anvil.json` | ANVIL wave-18 cross-check: every number reproduced, but scope (26/30 not all), file attribution (JS fallback, not `v20-fixes.css`), a second suppressor (`clip`), the 30-was-never-measured sentence, and the test census all corrected |
| `data/peer-adjudication-response.json` | Cross-check against the independent cinnabar adjudication already in `main`: **MC-04 withdrawn**, MC-02 defended with a measurement on cinnabar's own anchor, MC-03 left as a genuine count conflict |
| `data/scroll-lock-witness.json` | **MC-06** — the consent modal's scroll lock does not work (`html{overflow-x:hidden}` blocks body overflow propagation); measured at both anchors, so pre-existing; promoted out of MC-02 |
| `data/anchor-drift-witness.json` | Live `main` moved to `025b9b2` after this pass began; per-finding survival check at HEAD, and MC-02 flagged for re-measurement |
| `data/geo-chip-witness.json` | MC-03 reproduced per city (68 of 125 match the pattern, zero differences; 40 are true grammar defects), the fix built and re-counted to 0, and the three greps that give 69 / 64 / 68, the three greps that give 69 / 64 / 68, and one false positive withdrawn |
| `data/consent-reference-witness.json` | MC-04's page-by-page enumeration — **now historical**: it counts the source tree, and the published artifact is versioned (see `peer-adjudication-response.json`) |

## Preservation boundary

Anchored to `c02678a`. Findings must be re-proven if Product HEAD or the live release SHA moves; do not carry them forward silently.
