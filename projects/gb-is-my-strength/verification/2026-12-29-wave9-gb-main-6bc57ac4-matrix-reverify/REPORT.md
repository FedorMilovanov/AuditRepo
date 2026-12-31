# Wave 9 Matrix Drift Audit — `gb-is-my-strength` (`main@6bc57ac4`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/gb-is-my-strength` `main@6bc57ac44278699898bb8bca739a5b6462beefb1` (`PR #2625`)
- **Automated witness**: `audit_wave9_gb_facts.mjs` → `evidence/wave9-gb-facts.json`
- **Hosted CI witness**: GitHub Actions scheduled run `52306975619` (`Dependency Security`, `2026-12-28T13:40:31Z`, commit `2c0a9bb7`)

## Verified matrix drift on `main@6bc57ac4`

1. **`SYS-HEAD-ASSET-PROJECTION-PROLIFERATION` (narrowed further)**:
   - `0` hardcoded `?v=` literals and `0` `blagayavest` production URLs remain across all `633` `.astro` files (`src/lib/asset-version.js` + `BaseLayout.astro`).
   - Remaining hardcoded projection surface is `1,330` `https://gospod-bog.ru/...` references across `67` Head/Chrome/Layout files (including `62` `feed.xml`, `37` `manifest.json`, and `icons/icon-512.png`).
2. **`SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` (re-verified at `6bc57ac4`)**:
   - `node scripts/css-layer-validator.js css/site.css --ceiling=200` passes all three CSS roots with explicit `!important` ceilings and `@layer` ratchet floors:
     - `css/home.css`: `35.3%` `@layer` (floor `35.3%`), `52/52` `!important`
     - `css/floating-cluster.css`: `10.2%` `@layer` (floor `10.1%`), `523/524` `!important`
     - `css/site.css`: `18.0%` `@layer` (floor `18.0%`), `200/200` `!important`
   - Remains active as an architectural governance defect because `@layer` adoption is still `10.2%–35.3%` (well below the advisory `80%` threshold) and `css/site.css` still needs an explicit `--ceiling=200` override.
3. **`SYS-DEPENDENCY-ADVISORY-LIFECYCLE` (status corrected)**:
   - Scheduled `dependency-security.yml` run `52306975619` (`2026-12-28T13:40:31Z`) executed and **failed** at step `Enforce dependency security contract` (`scripts/npm-security-contract.mjs` fails on `uncovered` or `expired` moderate/high/critical advisories while `data/security-advisory-dispositions.json` still has `dispositions: []`).
4. **`GBS-CHROME-LABEL-IN-NAME-MISMATCH` (narrowed)**:
   - `Konfessii` brand link fixed (`#2621`); `scripts/chrome-label-focus-traversal-contract.mjs` (`#2618`) covers `11` chrome surfaces (excluding only `.np-u-type-open`).
   - Residual confirmed on `main@6bc57ac4`: `js/site.js:269` still renders `.gbx-tts-speed` with visible text `${rate}×` and `aria-label="Скорость"` (omitting the rate number).
5. **`GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS` (re-verified at `6bc57ac4`)**:
   - `#menuBtn` across Nagornaya `PageChrome.astro` files now uses `w-11 h-11` (`44×44` px, `#2620`, `8/9` chromes) while still rendering three `<div class="bar h-0.5 bg-white">` elements; physical Windows HCM runtime verification remains missing.
6. **`GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` (still reproduces on `6bc57ac4`)**:
   - `css/floating-cluster.css` still defines `.font-step` with `padding: 0` (`--sm` `13px`, `--lg` `21px`) and `.toc-sheet__handle` without a `28×28` px interactive box.
