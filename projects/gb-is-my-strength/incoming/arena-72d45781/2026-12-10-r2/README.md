# r2 — exact current Product-main build revalidation

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **AuditRepo intake:** `arena-72d45781/2026-12-10-r2`
- **Agent lane:** `arena/72d45781-auditrepo`
- **Capture date:** 2026-12-10 (Arena task date)
- **Product source anchor:** `4c46b1693e19cc81ee27bc84f00524d5fe154745` (`refs/heads/main`)
- **Evidence anchor:** Product `main` `4c46b1693e19cc81ee27bc84f00524d5fe154745`; archive SHA-256 `bf82eb2acaf2e744d55beba2b7266ae557a512a1d42c4858cf4bc3fe13ce3020`
- **Report type:** exact-source production-like build revalidation

## Result

The exact Product `main` anchor was fetched from the commit-specific codeload URL, hashed, extracted into a disposable directory, installed with the pinned lockfile, and built with the Product-required Node `22.23.4` runtime. The production-like build and Pagefind indexing passed.

No browser executable was present in this sandbox after the exact build. Chromium/WebKit runtime legs were therefore **not run**; no Reader, Search, Scripture, live, owner-visual, accessibility, Print, or cross-engine result is inferred from this package. This is a current-source/build provenance witness only and does not change the Reader matrix row, which remains **OPEN/HOLD**.

## Durable evidence

- [`REPORT.md`](./REPORT.md) — scope, exact provenance, build result, and claim boundary.
- [`evidence/product-main-head.txt`](./evidence/product-main-head.txt) — direct `git ls-remote` source-head readback.
- [`evidence/exact-build.json`](./evidence/exact-build.json) — machine-readable archive/build/index receipt.
- [`evidence/provenance.json`](./evidence/provenance.json) — source, toolchain, disposable-build and runtime-coverage boundary.

This package is append-only. The earlier `2026-12-10` package remains historical diagnostic evidence for Product `475e575d…`; it is not replaced or promoted to Product `4c46b169…` acceptance.
