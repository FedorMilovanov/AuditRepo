# Experiment — rebuild of July atlas artifacts on current Product main (2026-12-10)

**Agent:** arena-bf3d809e · **Product anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
**Witness class:** W3 artifact + W2 source (reproducible commands; run in blobless sparse clone, read-only w.r.t. Product).

## Environment
- `git clone --filter=blob:none --no-checkout https://github.com/FedorMilovanov/gb-is-my-strength` + sparse cone `scripts/genealogy-build data/genealogy docs/design-references`, `git checkout main` → HEAD `850a1ca48`.
- Node v22.22.3. Network egress: `raw.githubusercontent.com` NOT reachable from this sandbox.

## Run 1 — deterministic scene builder (zero-dep)
```
$ node scripts/genealogy-build/build-atlas.mjs /tmp/atlas-scratch
[build-atlas] atlas-interactive.html · тело 216538 симв. · хребет 9 · кластеров 12 · истории 5
rc=0
```

## Run 2 — fixture self-checks
```
$ node scripts/genealogy-build/build.mjs test
... ok: person→Group/Place refs типизируются …
... ok: (f) founder target вне person corpus не считается dangling family ref
[genealogy-build] tests done
rc=0
```

## Diff — committed vs rebuilt `data/genealogy/v2/build/atlas-interactive.html`
- `diff` line count: **4 lines total = 1 changed line** (the embedded `const ATLAS={…}` data blob).
- sha256 committed: `27508e6ea093e55143cba917a6feb1f0a0f6e9299373f265feba0915d28d5b9e`
- sha256 rebuilt:   `fa65f80364cd25b7f0c9177e0e98ba21b1aa318e4f33e36b6f22572883ca3553`
- JSON-level compare of the embedded payload:
  - structure equal: `spine` 9, `spineY`, `clusters` 9, `listCards` 3, `history` 5, `nationBranches` 3, `epochs` 6, `quickLinks` 10, `tour` 8, `legend` 8, `coverage`, `mtLk`, `counts` {spine 9, clusters 12, history 5};
  - **data drifted:** `members` 10 of 12 keys differ (sample: `matthew1`, `levites`, `ishmael`, `david-house`, `luke3`, `abr-desc`); `lexAll` **47 of 253** entries differ (sample lexAll[79]: old `Ханох` conf `certain`, sources `["Strong's H2585","BDB","Gesenius","Толковая Библия Лопухина"]`, ref `Быт 4:17`; new `Ханóх`, conf `None`, sources `[]`, ref `Быт 5:18`).
- Interpretation: the committed HTML embeds an older `name-etymology.json`/member-list state. The build itself is current and deterministic; the committed artifact is a historical snapshot. Regenerate before reuse.

## Run 3 — full pipeline `build.mjs` (HOLD)
```
$ node scripts/genealogy-build/build.mjs
[genealogy-build] fetch: tipnr ← https://raw.githubusercontent.com/STEPBible/STEPBible-Data/<pin>/…txt
[genealogy-build] ОШИБКА: fetch failed
```
- `data/genealogy/v2/build/layout-l0.json` mtime unchanged after the failed run → **not rewritten**; no false "byte-identical rebuild" claim.
- Root cause: `fetchSources()` requires SHA-256-pinned sources in `.cache/` (not tracked in git) or live fetch from `raw.githubusercontent.com` (unreachable here). `layout-l0.json` sha256 at anchor: `6e836bb55a8973c75a7211723a30a2b55fa17961e6d1966b7080753e5fabfee8`.
- Determinism of `buildLayoutL0(persons, clusters, eras)` is supported by code inspection only (`scripts/genealogy-build/lib/layout-l0.mjs`: pure function, no `Math.random`, no `Date`, no I/O). Byte-level regeneration = **HOLD pending environment with the pinned TIPNR cache**.

## Conclusion
- W3: build-atlas artifact generation works on current main; committed atlas HTML is stale vs current data (measured drift 47/253 + 10/12).
- W2: L0 geometry mechanism is deterministic by construction; full rebuild not re-verified (environment limitation, honestly bounded).
