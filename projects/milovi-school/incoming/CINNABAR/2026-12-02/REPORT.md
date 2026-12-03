# CINNABAR — Milovi School bounded audit (2026-12-02)

## Meta

- Project: `milovi-school`
- Source repo: `FedorMilovanov/Milovi_School`
- Agent: CINNABAR
- Date: 2026-12-02
- Audited branch/ref: School `main`; AuditRepo `arena/023ac60f-auditrepo`
- Audited anchor (SHA / artifact / live snapshot): `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`; host-read `https://french.milovicake.ru/release.json` matched this SHA on 2026-12-02
- Environment: Debian 12, Node `22.23.4` from `/tmp/node22` (School requires `>=22.23.4`), Python with isolated audit libraries
- Build mode: production-like local `dist`, plus source/static contracts; live boundary limited to host-read release identity
- Browser / device if used: none for the zero-state claim. Existing KESTREL/SAFFRON browser evidence is peer evidence and is not imported as CINNABAR runtime proof.
- Scope: exact-head build, TypeScript, ESLint, content/build/site/no-JS/SEO/privacy gates, production dependency audit, Cake ↔ School link/entity boundary
- Explicit exclusions: full 158-article editorial fact-check, production browser, field CWV, provider/social writes, credentials, legal certification
- Signal class: Product / build verification
- Proof state: `PASS` for local build/static gates; `UNPROVEN` for production runtime and field metrics
- Claim boundary: a successful exact-source local build and its permanent audits do not prove the deployed production artifact or real-user experience
- Preservation boundary: School repository read-only; no MASTER mutation and no Product repair
- Semantic owner: School; durable matrix decisions remain with the authorized verifier
- Overlapping active owner/PR/branch check: KESTREL `#622` and SAFFRON `#626` contain School evidence; both are open peer intakes. CINNABAR independently ran the gates rather than copying their conclusions. ARGENT `#621` is closed/withdrawn.

## 1. Verified current state

| Check | Exact result at `9a0b52e6` |
|---|---|
| Node | `22.23.4`; system `22.22.3` is below the declared engine and is not a valid build witness |
| `npm run build` | PASS: 169 pages; 963 files; 76,546,048 bytes |
| `npm run check` | PASS (`tsc --noEmit`) |
| `npm run lint` | PASS (`eslint .`) |
| `npm run audit:content` | PASS, including article depth, editorial quality, history evidence, canon articles, source links, attributed quotes and mixed-script checks |
| `npm run audit:build` | PASS: 170 documents, 172 HTML files, 163 hydrated island documents, 18,728,137 bytes; 725 srcset candidates resolved; no post-processing |
| `npm run audit:site` | PASS: 158 articles, 44 FAQ pages/127 questions with zero parity failures, 13 contrast tokens, no-JS 16,317 checks, SEO 31,030 checks over 168 indexable pages |
| `npm run audit:privacy` | PASS: 172 HTML documents |
| `npm audit --omit=dev --audit-level=moderate` | PASS: 0 production vulnerabilities |
| Development advisory boundary | `cross-spawn` critical and `minimatch` high appear only in the full development audit; no shipped runtime path is asserted |
| Local release marker | `dist/release.json` = `{"repository":"FedorMilovanov/Milovi_School","sha":"development"}`; expected local build mode, not production proof |

Evidence: `evidence/school-build.log`, `school-check.log`, `school-lint.log`, `school-content.log`, `school-audit-build.log`, `school-audit-site.log`, `school-audit-prod.log`; compact `projects/milovi-cake/incoming/cinnabar/2026-12-02/data/school-gates.json` in the Cake package.

## 2. Cake ↔ School boundary

- Source links identify School as a separate educational project, not a cake-order catalog. The wedding footer explicitly says: “Milovi School — бесплатная библиотека … Это отдельный информационный проект, не каталог заказов.”
- School article/header links back to Cake are explicit external links with accessible labels (`ArticleView.tsx:143`, `aria-label="Перейти на основной сайт Milovi Cake"`). The link relationship is deliberate and bounded, not evidence of doorway pages or a link scheme.
- School’s own permanent audits enforce educational-boundary disclaimers, source quality, canonical/robots/SEO contracts, main landmarks, no-JS content and privacy. The exact-head run passed those contracts.
- CINNABAR did not independently re-verify AI-crawler policy, every external citation, or every outbound link target. KESTREL’s external-platform/identity statements remain peer claims.

Result: **no new necessary School work is proposed**. Preserve School’s zero-state unless a verifier finds a specific contradiction.

## 3. Challenges and negative findings

### Challenge: dev-only advisories as a production defect

- Target report/finding: possible interpretation of `npm audit` output
- Reason: production dependency audit is clean; development advisories do not establish a deployed vulnerable code path
- Contradictory evidence angle: `npm audit --omit=dev` versus full development audit
- Evidence anchor: `evidence/school-audit-prod.log`; `data/school-gates.json`
- Recommended result: invalid as a current production defect; retain as maintenance context only

### Challenge: local `release.json=development` as release drift

- Target report/finding: possible production identity mismatch
- Reason: local build mode intentionally emits `development`; host-read production release identifies `9a0b52e6`
- Contradictory evidence angle: build artifact versus host-read live release
- Evidence anchor: local `dist/release.json`; `https://french.milovicake.ru/release.json`
- Recommended result: invalid; do not report production drift

### Negative finding: no new Cake/School boundary defect

- Target report/finding: KESTREL School synergy hypothesis space
- Reason: links are explicit, educational/commercial roles are stated, and School’s own gates pass
- Contradictory evidence angle: independent source read plus full local gate run
- Evidence anchor: `9a0b52e6`; `evidence/school-audit-site.log`
- Recommended result: no row; preserve zero-state

## 4. Value, verification and repair boundary

- User/operator impact: no new necessary work found in the bounded scope.
- Recurrence risk: not applicable without a defect.
- Recommendation: preserve; do not create a School repair lane from this pass.
- What does **not** need global revalidation: all 158 articles’ factual accuracy, external social platforms, production CrUX, provider state.
- Is live evidence actually required? yes before a production-runtime or field claim; no for the local-build PASS recorded here.
- Required exact-head checks for any future School change: `npm run validate` under Node `>=22.23.4`, plus exact-head protected workflows.
- Is merge admission machine-enforced? AuditRepo intake gates yes; Product/School repair-head enforcement must be read on that head.

## 5. Summary for verifier

- Strongest evidence: exact-head local build and full permanent audit suite pass; production dependency audit is clean.
- Findings likely current: none.
- Likely invalid interpretations: dev-only advisories as shipped vulnerabilities; local development release marker as production drift; deliberate Cake/School cross-links as a link scheme.
- Highest-value next work: no School work from CINNABAR. Return to Cake’s independently reproduced dark-story and no-JS findings.

## Files in this intake folder

1. `REPORT.md` — this report.
2. `README.md` — scope and verifier notes.
3. `evidence/school-build.log` — 169-page build.
4. `evidence/school-check.log` — TypeScript.
5. `evidence/school-lint.log` — ESLint.
6. `evidence/school-content.log` — content/source/editorial gates.
7. `evidence/school-audit-build.log` — raw build and hydration payload.
8. `evidence/school-audit-site.log` — site/no-JS/SEO/history/indexnow gates.
9. `evidence/school-audit-prod.log` — production dependency audit.

## Status boundary

This report uses exact evidence labels and a bounded `PASS`; it does not assign durable matrix classifications or claim production runtime, editorial infallibility, or field performance.
