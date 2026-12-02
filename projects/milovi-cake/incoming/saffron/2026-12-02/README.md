# SAFFRON — Milovi Cake / School / VCM evidence intake, 2026-12-02

## Identity

- Agent: **SAFFRON** (independent auditor; not MAX, not VIOLET)
- Date: 2026-12-02
- Branch: `arena/67ae56a0-auditrepo` (Arena-assigned; one cumulative PR)
- Base AuditRepo: `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Prior checkpoint: `1cc5a9b`
- Report: `REPORT.md`; peer calibration: `PEER_OVERLAP.md`

## Source commits

- Product `FedorMilovanov/Milovi_Cake`: audited anchor `c02678ae8229ccae88116e71231e2d97c0748b7b`; current-head recheck at `025b9b241c0d51156157f54f7f65320918dc7179` (gallery source unchanged; rebuilt artifact).
- Milovi School `FedorMilovanov/Milovi_School`: `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`.
- Video Channel Manager `FedorMilovanov/video-channel-manager`: `8b6f94b1` (shallow clone; tests run from source).
- AuditRepo: `1cc5a9b` checkpoint at intake start.

## Evidence anchor

- Evidence anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179` (built Pages artifact), School `main@9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (local astro build), VCM `main@8b6f94b1` (source tests).

## Environment / build modes

- Debian 12 x86_64, Python 3.11, Node 22.22.3 (Product) and npm-installed Node 22.23.4 (School engine requirement), 2 CPU, ~3.8 GiB RAM.
- Chromium 153.0.8010.0 + Playwright 1.64.1 isolated in `/tmp/arena-browser`; Lighthouse 12.6.1.
- Product: `npm ci`, `python3 scripts/build_pages_artifact.py` → 406 files + `.nojekyll`/`release.json`; served by Product's own gzip `scripts/serve_pages_artifact.py` on port 4300 (and isolated 4310–4313 for A/B copies).
- School: `npm ci` + `npm run build` → 169 pages; served `dist/` on port 8081.
- VCM: source-level pytest with isolated venv; no provider calls.
- Direct egress to milovicake.ru, french.milovicake.ru, VK, Telegram and Instagram: **BLOCKED** at sandbox TLS. Live production/social claims are NOT made from this session.

## Signal class

Product / school / control-plane / environment / historical (each finding labels its own class).

## Claim boundary

Local exact-commit artifact and browser evidence only. No claim of production CrUX/field state, live provider/social state, current queue occupancy, or publication. No provider write occurred.

## Preservation boundary

AuditRepo intake only. Product, School and VCM source trees were not committed to. VCM provider state was not mutated. Temporary A/B copies remained outside the Product clone's Git state; the Product clone was checked out at `025b9b24` only for the final artifact build.

## Semantic owner

- Product gallery CLS mechanism: `Milovi_Cake` gallery runtime (`js/gallery/main.js`, `gallery/index.html`, `css/gallery/gallery-2026.css`).
- Product residual performance: existing owner `MC-MOBILE-PERF-BUDGET-001` / `Milovi_Cake#100`.
- School: Product `FedorMilovanov/Milovi_School`; no new admitted work.
- Social/provider publication state: VCM canonical issues #809, #792, #790, #662 and protected state branches.

## Overlapping active owner/PR/branch check

At wave start, no open Milovi Cake / School / VK-specific AuditRepo PR was found (`gh pr list`, 200+ PRs). Product had no open PRs; issue #100 remains the performance owner. Historical merged Product PRs #137 (gallery batching) and #144 (CLS reporting) are context, not open owners of the currently measured filter-row shift.

Post-hoc peer collision check: KESTREL PR #622 (`acbfb294`, 17:39 UTC) and ARGENT PR #621 (`75639026`, 17:26 UTC) were already open while SAFFRON's wave was in progress; the wave-start collision check missed them, and SAFFRON PR #626 was created later at 18:03 UTC. They do not duplicate SAFFRON's gallery candidate because their Product browser route coverage did not render `/gallery/`; KESTREL's gallery reference is a video-sitemap comparison, not a browser CLS measurement. KESTREL's Telegram split is source-confirmed, its live VK/social claims remain unverified by SAFFRON, its VK #563 discrepancy is stale, and its "no VCM Milovi VK lane at all" wording is overbroad. Full dispositions: `PEER_OVERLAP.md`; evidence: `evidence/peer/`, `evidence/vcm/vk-lane-source-boundary.log`.

## Final wave-2 checkpoint

- Final audited anchors: Product `c02678ae` plus current-head recheck `025b9b24`; School `9a0b52e6`; VCM `8b6f94b1`.
- Final evidence: `REPORT.md`, `EVIDENCE_INDEX.md`, `GALLERY_REPAIR_BOUNDARY.md`, `evidence/`, `artifacts/gallery-cls-ab-summary.json`, `artifacts/gallery-responsive-reserve-v2-summary.json`.
- New candidate: Product `/gallery/` filter-row CLS at exact `025b9b24`: 0.094129 at SAFFRON 390x844 DPR2 and 0.068818 at Product's 412x915 DPR1.75 CI profile. Mechanism A/B tested (filter-row reserve → CLS 0/3 runs at 390; naive 100svh removal → 0.511016, rejected). The CI-profile value is below Product's hard 0.1 gate, so the candidate is a real sub-threshold defect, not a currently failing gate.
- Repair-boundary addendum: exact 280–900px transition sweep (plus 1024/1440px spot checks) proved the original 160px-only reserve incomplete at 280–302, 401–410 and 501–544px. Corrected experimental v2 (202/160/118/76px at exact 303/411/545px transitions) matched final geometry at every integer width in the full 280–900px sweep, with CLS 0 in the transition probes, cold-delayed-font/resize checks and 3/3 Product CI-profile runs. It remains experimental: JS/module failure leaves a blank band; SSR leaves inert controls without JS and showed worse local Speed Index/TBT. See `GALLERY_REPAIR_BOUNDARY.md`; do not apply v1 as a hotfix.
- Existing Product #100 residual remains unmodified and unclosed; no CrUX/live claim.
- School exact-current build/audit/browser: PASS; no new work.
- VCM 79 focused tests + 27 bundle validations: provider boundary HOLD; no provider mutation. Post-hoc KESTREL #622 overlap check: no duplicate gallery owner; KESTREL's distinct ecosystem findings preserved; VK #563 discrepancy rejected as stale and VCM VK lane wording narrowed to no workflow-level provider path.
- One cumulative branch/PR only; no repeated setup, build, audit, push or PR work.
- Remaining hard blockers for broader closure: direct production/social egress, live CrUX and provider state; screenshots not pixel-reviewed.
- No prior accepted findings in this wave; the invalid mobile-cart, 100svh-root-cause, CDN-error and suburb-meta hypotheses must not be rediscovered.
