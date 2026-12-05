# CALIPER — Milovi School intake, 2026-12-02

## Agent

- **Агент:** CALIPER (independent auditor, MILOVI GALAXY OMEGA wave)
- **Проект:** milovi-school (`FedorMilovanov/Milovi_School`, production `https://french.milovicake.ru`)
- **Audited anchor (SHA):** `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (`main`, 2026-11-28, PR #82)
- **Production identity:** `https://french.milovicake.ru/release.json` returned the same SHA on 2026-12-02 (host-side fetch; the sandbox cannot reach the host directly)
- **Environment:** Debian 12 sandbox. Node **22.23.4** taken from `node-linux-x64@22.23.4` because the image's 22.22.3 is refused by Astro 7. Python 3.11 with BeautifulSoup/lxml/Pillow. Chromium `153.0.8010.0` via `@sparticuz/chromium` + `playwright@1.64.1`, serving `dist/` from `127.0.0.1:8090`.
- **Scope of this pass:** the 14 static routes + 158 article routes of `dist/`, the build/gate surface, the consent loader, the layout contracts (`global.css`, `MainCategories.tsx`, `ArticleView.tsx`, `ScrollToTop.tsx`), and 20+ rendered viewport combinations including 320–430 px phones and short viewports.
- **Claim boundary:** everything below is a statement about `9a0b52e` in the local checkout and, where stated, about the live release that reports the same SHA. Nothing here was measured against a newer Product HEAD.

## Identity check

`git grep -il caliper` over the AuditRepo worktree and the branch history had no hits before this package; `projects/milovi-school/incoming/` contained only `README.md`; `gh pr list --state all` for both Milovi repositories shows no CALIPER branch or PR. The name is used here for the first time.

## Contents

| File | What it holds |
|---|---|
| `README.md` | this identity / scope / reproduction block |
| `REPORT.md` | verified state, new findings, classifications, withdrawals, integration proposals, gaps |
| `data/browser-matrix.json` | raw measurements for every finding (viewport, rects, percentages, focus state) |
| `data/consent-modality-contrast.json` | The two consent panels differ on the *modality* axis: Cake announces `aria-modal="true"` and delivers non-modal (lock fails), School announces `"false"` and is effectively modal (dock covered) — each wrong in the opposite direction |
| `data/anchor-table.json` | the in-page anchor landing table across 7 phone viewports |
| `data/spot-witness.json` | W3 artifact + W2 source spot-witness for MS-01 (built CSS/HTML vs. source, independent of the browser harness) |
| `data/dock-clearance-witness.json` | W2 source witness for MS-02/MS-03/MS-05 — the dock lift `ScrollToTop`/`Toast` already apply, and the consent panel's own viewport-anchored CSS |
| `data/editorial-boundary-witness.json` | W2/W3 witness for MS-08 — corpus enumeration, on-page contradiction order, and the Telegraph provenance of the transplanted CTA |
| `data/collapse-witness.json` | Second-method re-measurement of MS-01/MS-02 (fresh context per viewport, per-card heights), the executed results of all three MS-07 assertions, and two corrections to this package's own published figures |
| `data/name-spelling-witness.json` | MS-06 re-verified by visible-text count (2 vs 87, not 1 vs 265), plus the `title`-on-`aria-hidden` duplication |
| `data/gate-differential-witness.json` | The repository's own required CI gates run on the same build (38/38 and "passed") beside this package's failing probe — the gate-blindness claim as a measurement, not an inference |
| `data/lifecycle-witness.json` | W6 history / W5 lifecycle witness — introduction commit for MS-01/02/03/08, the never-re-measured 340 px, and the `f540e8d` half-migration that set the shape of the MS-03/MS-05 fix |
| `shots/*.jpg` + `*.artifact.json` | five witness captures, each with a sha256 sidecar |

## Reproduction

```bash
cd /home/user/work/Milovi_School            # clone at 9a0b52e
export PATH=/tmp/nodepkg/n/package/bin:$PATH   # node 22.23.4
export PYTHONPATH=/tmp/pydeps                  # bs4/lxml/pillow
npm ci && npm run build                        # 172 html, 158 article routes
node /tmp/school_serve.mjs                     # static server on 0.0.0.0:8090
```

**History work needs a full clone.** The anchor checkout was shallow (210 commits, grafted at `2b581a9`); `git fetch --unshallow` was required before any `git log -S` result could be trusted, and `--diff-filter=A` returned graft artefacts until it was done. Any commit citation in this package was produced after the unshallow.

Rendered probes were run with the local Cormorant Garamond subsets installed through request interception (`/tmp/lib_fonts.mjs`); without that substitution the browser has no webfont at all in this sandbox, and every Cyrillic measurement below would be wrong for the fallback face rather than for the shipped design.

## Preservation boundary

Anchored to `9a0b52e`. Findings must be re-proven if Product HEAD or the live release SHA moves. Do not carry them into MASTER on this single witness — see `REPORT.md` §7.
