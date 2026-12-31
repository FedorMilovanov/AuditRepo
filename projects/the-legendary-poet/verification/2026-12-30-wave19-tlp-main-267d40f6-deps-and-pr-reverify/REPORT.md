# Wave 19 Audit — `TheLegendaryPoet` (`main@267d40f6`) Advisories & Open PR Check-Run Reverify

- **Date:** 2026-12-30
- **Product repo:** `FedorMilovanov/TheLegendaryPoet`
- **Verified Product `main` SHA:** `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6`
- **Automated witness:** `audit_wave19_tlp_facts.mjs` → `evidence/wave19-tlp-facts.json`

## Key Findings on `main@267d40f6`

1. **`TLP-VITE-DEV-ADVISORY-001` (expanded `vite@7.3.7` + `semver@6.3.1`):**
   - `npm audit --audit-level=moderate` on `main@267d40f6` fails (`exitCode: 1`) with **2 vulnerabilities (`1 critical`, `1 moderate`)**:
     - `vite@7.3.7` (`GHSA-p4f5-76q4-ffq7`, critical; `fixAvailable: 7.3.8`),
     - `semver@6.3.1` (`GHSA-rfgr-cjwv-66j6`, CVSS 6.2, moderate, ReDoS in range parsing; `node_modules/semver` in `package-lock.json`).
   - Note: `TheLegendaryPoet` has no `npm audit` blocking script in `package.json` / `.github/workflows/`. Open `PR #738` (draft, `fix(security): update Vite to 7.3.8`) patches `vite` only (leaving `semver@6.3.1`) and currently fails CI in `browser-qa` (`Run base iPhone Safari QA in fresh browser processes`, `52434246311`), `wait for full exact-head Manual Browser QA certification` (`52434246119`), and `merge-certification`.

2. **Open Remediation PRs for Wave 14 Defects (`2026-12-30`):**
   - **`PR #735`** (`fix(community): reliable ratings and comments under network failure`, fixing `TLP-COMMUNITY-HELPFUL-COLLAPSE-AND-OFFLINE-STALL-001`): all applicable checks (`merge-certification`, `wait for full exact-head Manual Browser QA certification`, `browser-qa`, `brand-deep-audit`, `ci`, `contracts`, `validate`) are `SUCCESS`.
   - **`PR #734`** (`fix(community,audio): canonical target authority, Turnstile recovery and source-epoch teardown`, fixing `TLP-COMMUNITY-TARGET-AUTHORITY-001`, `TLP-COMMUNITY-TURNSTILE-DEAD-SCRIPT-001`, `TLP-AUDIO-DEFERRED-TEARDOWN-001`): `browser-qa` / `brand-deep-audit` / `contracts` / `verify` pass, while `wait for full exact-head Manual Browser QA certification` and `merge-certification` fail (`51463082610`).

## Matrix Disposition

- **Active count unchanged (`5`):** `3 P1 + 2 P2`, with `TLP-VITE-DEV-ADVISORY-001` expanded to cover both `vite@7.3.7` (`GHSA-p4f5-76q4-ffq7`) and `semver@6.3.1` (`GHSA-rfgr-cjwv-66j6`) and PR status evidence refreshed.
