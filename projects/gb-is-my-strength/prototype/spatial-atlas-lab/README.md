# Spatial Atlas Lab — SVG-First Prototype & PFLP Convergence (`2026-12-10`)

- **Role:** Independent AuditRepo Prototype Lab (`projects/gb-is-my-strength/prototype/spatial-atlas-lab/`) validating the Quality-First SVG-first architecture specified in [`../../incoming/arena-f2bcb980/2026-12-10/SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md`](../../incoming/arena-f2bcb980/2026-12-10/SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md).
- **Owner / Author:** `arena-f2bcb980` (`arena/f2bcb980-auditrepo`)
- **Source Product Anchor:** `FedorMilovanov/gb-is-my-strength` `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- **Status:** Lab reference prototype + real-browser Chromium `153.0.8010.0` witness (`NOT` live Product production code; `gb-is-my-strength` untouched).

## Lab Deliverables

1. [`index.html`](./index.html) — Lab portal comparing current baselines vs SVG-first targets.
2. [`genealogy-atlas.html`](./genealogy-atlas.html) — Single-`<svg>` interactive Genealogy Atlas implementing:
   - **L0 Panorama (`REF04`):** Central golden Messianic spine, 10 cluster scrolls from `v2/build/layout-l0.json` + **real in-place expandable `[Веер +N]` fan-outs** (`Elmqvist & Fekete 2010` drill-down/roll-up over `groups.json ∩ publishable/persons.json` with `0 px` spine shift), era chapters, minimap, zoom/pan, search, parchment/night themes, and paired semantic HTML/SR table (`Sharif et al. 2021`).
   - **L1 12 колен (`REF06`):** Radial wheel around Jacob with birth-order medallions `1..12`, evidence-graded maternal dots (`Лия`, `Рахиль` vs `pending`), Levitical & Messianic callouts, and bidirectional deep-links into Cartography `Shvatim` (`./cartography-atlas.html#route=shvatim&tribe=<id>`).
   - **L1 Семья Авраама (`REF09`):** Structured multi-generational family grid (`Авраам ↔ Сарра`, `Агарь → Измаил`, `Хеттура → …`, `Исаак ↔ Ревекка`, `Иаков + 4 матери` grouped chips + `Дина`) with `v2-draft` markers for unadmitted figures.
   - **L1 Матфей 1 / Лука 3 + L2 Двойное дерево (`A(x) ∪ D(y)`):** Chronological TimeNet-style comparative alignment view (`42` Mt / `76` Lk steps, `16` shared canonical IDs, `2` explicit non-collapsed textual forks `heli--luk-3-23` & `cainan--luk-3-36`) and interactive L2 Dual-Tree neighborhood explorer over all `154` `v2/publishable` persons & `181` relations.
3. [`cartography-atlas.html`](./cartography-atlas.html) — Parchment Cartography Atlas converging `base-geo.svg` (`1900×1430`), `sheet-engine` museum styling, `avraam` (`22` places, `8` stages), `ishod` (`11` places, `6` stages, 3 fail-closed Pihahiroth corridors), and **`shvatim` (`13` tribal territorial polygons with Manasseh `(З)`/`(В)` disambiguation + `#route=shvatim&tribe=...` deep-linking back to `REF06`)**, live **Greedy (`48` non-corridor points, `49` raw baseline) vs Rank-Preserving Simulated Annealing (`54` non-corridor points, `55` raw baseline, `-40%` hidden `15 → 9`)** PFLP label toggle, and `.paper-fx` vector-PDF filter toggle (`25.24×` PDF size reduction).
4. [`build_lab.mjs`](./build_lab.mjs) — Deterministic zero-dependency Node builder generating the lab pages directly from `/tmp/gb-product` (read-only).
5. [`verify_lab.mjs`](./verify_lab.mjs) — Headless Chromium `153.0.8010.0` desktop (`1440×900`) & mobile (`390×844`) interaction + SVG marks cap + screen-overlap + `startViewTransition` + mobile overflow + bidirectional deep-link verifier (`report.ok` gated on all checks).
