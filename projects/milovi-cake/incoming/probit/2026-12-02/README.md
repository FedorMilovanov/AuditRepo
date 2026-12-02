# PROBIT — independent audit intake, 2026-12-02 (wave 1)

| Field | Value |
|---|---|
| Project | milovi-cake |
| Source repo | FedorMilovanov/Milovi_Cake |
| Agent | PROBIT (independent auditor; not MAX) |
| Date | 2026-12-02 |
| Audited anchor | Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (`fix(qa): stabilize Windows validator and WebKit gallery test`, 2026-12-02T18:06+03:00) |
| Live snapshot | `https://milovicake.ru/release.json` → `{"repository":"FedorMilovanov/Milovi_Cake","sha":"c02678ae8229ccae88116e71231e2d97c0748b7b"}` (read 2026-12-02) — production == audited anchor |
| AuditRepo base | `main@5b59db0ab394023df09425eadcf8f491a62a9cb0` |
| Community | Milovi Cake / Milovi School / VCM (read-only) |

## Identity

Codename **PROBIT** — chosen after a repository-wide grep confirmed it is unused in
AuditRepo evidence and branch names, and after listing all open AuditRepo PRs (#603–#620):
no open PR touches `projects/milovi-cake/`. The only other Milovi actor observed this
session is **SAFFRON** (`arena/67ae56a0-auditrepo`, checkpoint `2026-12-02`, wave-1 plan only,
no committed findings). This intake deliberately does not depend on SAFFRON's plan.

## Environment actually used (not copied from prior sessions)

- Debian 12 x86_64, Node v22.22.3, npm 10.9.8, Python 3.11.2, Chromium 158.0.8127.0
  (`@sparticuz/chromium@158.0.0` + `playwright-core@1.65.1`, AL2023 libs via `LD_LIBRARY_PATH`).
- **Sandbox shell/host egress to `milovicake.ru`, `vk.com`, `youtube.com`, `api.vk.com` is blocked**
  (`curl` rc=35 `SSL_ERROR_SYSCALL`, Chromium `ERR_CONNECTION_CLOSED`). Production HTML was read
  through the host read surface (page-fetch), and *rendered* behaviour was measured against the
  **exact production bytes served locally** (`python3 -m http.server` on the checkout at the
  audited SHA, with `--host-resolver-rules=MAP milovicake.ru 127.0.0.1:8080` so that origin,
  absolute paths and `sw.js` scope match production). Localhost is not production; every claim
  below states which surface it comes from.
- `python3 scripts/audit.py` (repo's own gate) → **AUDIT PASSED, 12 warnings** on this SHA.
- `python3 scripts/check_prigorody_uniqueness.py` → PASS (mean Jaccard 0.591, max 0.614).
- `python3 scripts/check_prigorody_idempotent.py` → PASS (14/14).
- `python3 scripts/sync_prigorody_sitemap.py --check` → synchronized.

## Claim boundary

Read-only audit. No Product commit, no provider write, no message to a real recipient, no
sitemap/GSC/API mutation. No measured analytics, ranking or traffic data was available; nothing
below infers commercial results.

## Validation of this intake

- `python3 scripts/validate_audit_repo.py` → **PASS**, exit 0 (repository default mode).
- Strict mode on the changed paths only
  (`AUDITREPO_STRICT_REPORT_CONTENT=1` + `AUDITREPO_CHANGED_PATHS_FILE` listing this folder):
  **no `milovi-cake` or `milovi-school` complaint**. The strict run still exits 1 because 40
  pre-existing intakes in `gb-is-my-strength` and `the-legendary-poet` have no labelled anchor;
  that is not caused by, and not repaired by, this wave.

## Contents

| File | What it is |
|---|---|
| `README.md` | identity, environment, claim boundary, validation record |
| `REPORT.md` | findings: facts, candidates, access limits, intentions, peer status |
| `01-mobile-top-cart-filled-no-affordance.png` | 390×844, saved basket of 1, `scrollY=0` — no cart affordance |
| `02-mobile-scrolled-bottom-bar-with-cart-badge.png` | same session after 700 px scroll — bottom bar appears with badge `1` |
| `03-gallery-390-counters.png` | `/gallery/` at 390 — 44 cards, counters populated |
| `04-gallery-video-lightbox-390.png` | video card open in `#lbRoot`, `video-01-knigi.mp4` playing |
| `05-meringue-roll-hero-390.png` | hero served `meringue_roll-hero-m.avif` vs `width=960 height=1080` hints |
| `06-gatchina-390.png` | suburb landing at 390 (payload uniqueness spot-check) |
| `07-wedding-1440.png` | `/svadebnye-torty/` at 1440 |

## Post-anchor recheck — Product moved once while this wave was written

The audited anchor `c02678a` stayed the *content* anchor; discovery is `c02678a…025b9b2`.
Independent recheck at the new Product head (`main@025b9b241c0d51156157f54f7f65320918dc7179`,
merged 2026-12-02T17:52:20Z, `fix(perf): eliminate redundant scroll and dock layout work`,
20 files, +279/−46, single parent `c02678a`) — **every wave-1 finding is unchanged there**:

| Probe at `025b9b2` | Result |
|---|---|
| `scripts/audit.py` | byte-identical to `c02678a` → hours gate blind spot (§1.3) and unreferenced-media cap (§1.5) stand |
| `css/style.css`, `css/mc-2026.css`, `js/nav.js` | byte-identical → `.header-nav{display:none}` at `max-width:768px`, dead 44×44 `.header-cart-btn` rule, `setVeiled` threshold all stand |
| `prigorody/gatchina/index.html` | only the `main.js?v=` cache key changed → `areaServed` still absent where it was absent |
| `index.html`, `js/main.js` | 2 changed lines (cache key + back-to-top scroll bookkeeping) |
| `tests/cart-accessibility.spec.js` | 1 new test (dock ResizeObserver); the 390 px `#cartBtn` path is untouched: now line 1280 still runs *after* `setViewportSize(1440)` and still follows `revealMobileAppBar()`, which scrolls to `max(520, 0.8·innerHeight)` |
| `sw.js` | only `CACHE_NAME` r192→r195 and the `main.js?v=` precache key |

Note for the pull request: `main` moved to `025b9b2` after this branch was cut from AuditRepo
`main@5b59db0`, so GitHub shows a textual conflict and the merge commit is refused. The
branch is built to be rebased onto current `main` (intake-only adds; no shared file is touched).
