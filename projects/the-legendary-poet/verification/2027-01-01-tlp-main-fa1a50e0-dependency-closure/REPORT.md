# The Legendary Poet · Dependency remediation on the merged build input

Verified on 1 January 2027 (Moscow). This closes `TLP-VITE-DEV-ADVISORY-001` from the [30 December audit](../2026-12-30-wave19-tlp-main-267d40f6-deps-and-pr-reverify/REPORT.md).

[Product #739](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/739) was squash-merged on 31 December at 20:45:31 UTC. [The resulting main commit](https://github.com/FedorMilovanov/TheLegendaryPoet/commit/fa1a50e09ac3dd6c4c0e1225a65394f3b28ea9bd) and reviewed commit `93679e3974a93e7cc30bf4efc9b657e9a533290b` have the same tree `18ff4251c0ace433e06f9205b6ff589ebfe1963a`. Only package.json and package-lock.json changed relative to `267d40f6`. The lockfile SHA-256 is `0116c7aaa02311ff6e7ffdd16251f5dcf9e574380c23d9548bd8a695306eea56`.

| Package in the lockfile | Before | After | Advisory | Dependabot |
|---|---|---|---|---|
| vite | 7.3.7 | 7.3.8 | GHSA-p4f5-76q4-ffq7 | [17](https://github.com/FedorMilovanov/TheLegendaryPoet/security/dependabot/17) and [18](https://github.com/FedorMilovanov/TheLegendaryPoet/security/dependabot/18) fixed |
| semver | 6.3.1 | 6.3.2 | GHSA-rfgr-cjwv-66j6 | [16](https://github.com/FedorMilovanov/TheLegendaryPoet/security/dependabot/16) fixed |

The authenticated alerts API returned `fixed` with `fixed_at=2026-12-31T20:46:09Z` for all three records. No open alerts remained at readback. Two different advisories affected three alerts.

## Evidence

- [CI](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/53021707749), all five [browser jobs](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/53021707652) and [merge certification](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/53021707848) succeeded on the reviewed commit. Fifteen workflows succeeded. The conditional deployment request was skipped.
- On the resulting main commit, a clean install and `npm audit --audit-level=moderate --json` returned zero vulnerabilities across 247 dependencies. Node 24.24.0 and npm 11.21.3 were used. The result is a snapshot of the registry at verification time.
- TypeScript and the production build passed. The local Linux check ran the TypeScript scripts through `node --import tsx` because the runner blocked the tsx IPC socket. All 14 route chunks met their budgets. All 102 raster assets matched. Hosted checks on the identical tree supplied full-media coverage.
- The [Pages deployment](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/53035647056/job/164241962691) succeeded on 31 December 2026 at 22:50 UTC. The live `site-source.txt` on the custom domain matched `fa1a50e09ac3dd6c4c0e1225a65394f3b28ea9bd`. The same job verified both `brand-release.txt` and `brand-emblem.png` against the built files. These checks cover release identity. The [post-merge browser run](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/53035647047) still needs separate follow-up for WebKit.

## Scope

Three community roots and the deferred audio teardown remain active. Their code did not change in #739. [Product #747](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/747) now carries the candidates from closed #734 and #735 through #740 and #743. It requires separate verification and a merge before any of these four entries can be retired. No disposition of the independent reader, editorial or publication issues follows from this dependency repair.
