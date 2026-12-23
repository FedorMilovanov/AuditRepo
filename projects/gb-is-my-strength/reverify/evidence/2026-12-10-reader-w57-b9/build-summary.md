# Exact-head local build witness

- Product source: `FedorMilovanov/gb-is-my-strength@b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`
- Environment: Node `22.23.4`; `npm ci --no-audit --no-fund` exit 0 under this Node version.
- Command: `npm run strangler:build:production-like` — exit 0.
- Astro check: 699 files, 0 errors, 0 warnings, 7 hints.
- Astro static build: 115 pages; desktop Reader hook reported 74 Reader heads and 13 verified assets.
- Post-build: legacy copy 1,087 files; cache-bust/Postbuild projection completed; relation, note, editorial metadata, Reader linear-text, heading hygiene and Pastor G-1–G-8 checks passed.
- Scope: local production-like `dist` only. No deploy/live-release claim. The run printed Shiki `greek` fallback notices and an unresolved build-time Open Graph image path for `/images/og-karty-1200x630.webp`; these were non-reader warnings and did not fail the build.
