# Closure Ledger — deep-movie-review

Append compact verification/repair wave outcomes here.

## Entry format

```md
## YYYY-MM-DD — title
- Scope:
- Signal class: Product / harness / control-plane / environment / historical
- Exact anchor:
- Result: closed / absorbed / stale-invalid / parked-risk / remaining
- Source-repo evidence:
- Regression witness:
- Live evidence: required+obtained / not required / not claimed
- Detailed evidence: optional
```

## 2026-12-30 — wave-18 dependency audit & PR gate investigation (`3fe10a77`)
- Scope: `MOVIE-DEPS-AUDIT` admission (`+1 direct`), `MOVIE-INTEGRATION` refresh (`#177`, `#186`, `#187`, `#188`, `#189`), and `3fe10a77` source confirmation.
- Signal class: Product / supply-chain / CI.
- Exact anchor: `FedorMilovanov/DeepMovieReview@3fe10a77fac158440652f0cd7a3960dca8fb4a06`.
- Result: remaining (`4 -> 5` active units: `4` direct + `1` system).
- Source-repo evidence: `.github/workflows/ci.yml:67,70` fails `npm audit --audit-level=info` (`11 moderate`: `semver` `GHSA-rfgr-cjwv-66j6` + `package.json` `overrides.minimatch: "11.0.10"` `GHSA-p9q2-3w37-w9wr`) and `--omit=dev` (`1 moderate`: `sharp/node_modules/semver@7.8.5`), blocking `PR #186`, `PR #188`, `PR #177`; `PR #187`/`#189` omit `minimatch` and fail `Native iOS Safari`.
- Regression witness: `audit_wave18_dmr_facts.mjs` (`12/12` pure-Node lock/workflow tests PASS; both `npm audit` commands exit `1`).
- Live evidence: not required (GitHub Actions CI checks observed via `gh`).
- Detailed evidence: [`wave 18`](../verification/2026-12-30-wave18-dmr-main-3fe10a77-deps-and-pr-audit/REPORT.md).

