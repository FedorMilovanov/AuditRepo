# PROBIT — independent audit intake, 2026-12-02 (waves 1–9)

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
| `08-mobile-cart-badge-on-veiled-dock-390.png` | wave 2: saved basket `1`, dock veiled at `y=864`, `scrollY=0` |
| `09-mobile-dock-revealed-390.png` | wave 2: same session at 700 px, dock visible with badge `1` |
| `10-meringue-roll-first-viewport-cta-390.png` | wave 2: the only above-the-fold CTA on `/meringue-roll/` |
| `NOTES-WAVE2.md` | raw wave-2 measurements, harness flags, and the do-not-reuse list |
| `22-date-input-ru-390.png` | wave 20: cart form at 390 — the date field prints `mm/dd/yyyy` above the hint «дд.мм.гггг» |
| `23-desktop-no-poster-1440.png` | wave 21: homepage at 1440 — the mobile-only hero poster is downloaded (38 041 B) and decoded while `display:none` and 0×0 |
| `24-catalog-attr-truncation-1440.png` | wave 22: the «Пирожное "Павлова"» card at 1440 — visually flawless, while its `alt`/`aria-label` truncate at the first quote |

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

Pull request #631 is open against AuditRepo `main@5b59db0` (the same base this branch was
cut from), reports `MERGEABLE`, and is intake-only: no shared file, no `verified/MASTER_BUG_MATRIX.md`
row, no `WORK_QUEUE.md` entry and no Product change is touched.

## Wave 2 addendum (same intake folder) — payload & navigation, measured on a gzip mirror

Wave 1 measured the *uncompressed* static clone (`python -m http.server`), which is a wire
upper bound, not page weight. For wave 2 I ran a second mirror on `:8081` that gzips text
types at level 9 and leaves media identity — the GitHub-Pages policy — and repeated the
cold-cache runs. Corrected numbers, each a median of 3 runs at 390×844 DPR2, Slow-4G
(1.6/0.75 Mbps, 150 ms RTT), CPU ×4, `Network.setCacheDisabled`:

| Route | LCP (gzip mirror) | wire | same route, uncompressed clone |
|---|---:|---:|---:|
| `/` | **1700 ms** | 472 KB | 4188 ms / 1376 KB |
| `/meringue-roll/` | **1376 ms** | 358 KB | 3172 ms |
| `/prigorody/gatchina/` | **1428 ms** | 600 KB | 3868 ms |

On this profile the owner's current headline budgets are met with margin: `LCP ≤ 2500 ms`
on both routes that `MC-MOBILE-PERF-BUDGET-001` names, `TBT`-proxy long-task total
0.9–1.2 s on `/` and 0.2–0.5 s on `/meringue-roll/`. This is **lab, warm edge, no CDN
difference** — it does not close the CrUX half of that residual, but it does mean the
"LCP 4.3 s" figure from the raw clone must not be quoted as production.

### 1.6 CSS the page cannot use (new)
- `/` transfers **80.7 KB gzip** of CSS across **9** `<link rel=stylesheet>`; **1478 rules
  never match** → 33.2 KB gzip (≈41 %) describe selectors absent from this route.
- `/dostavka-i-oplata/` is the extreme: it loads `style.css` (39.8 KB gz) for a page whose
  entire live rule set compresses to **5.8 KB** — 1650 of 1823 rules never match (≈86 % of
  its CSS bytes).
- `/prigorody/gatchina/` 1701 never-matching rules → 37.7 KB of 80.4 KB (≈47 %).
- Method caveat: `:hover`/`:focus`/JS-toggled states count as live, so these are **floors**.
  Both wave-1 "dead rule" observations (`.header-cart-btn` 44×44, `.bottom-nav`) are
  instances of the same structural fact: seven override stylesheets, 3443 rules, 2882 unique
  selectors, 369 selectors declared in ≥2 files, 83 in ≥3, 571 `!important` in
  `premium-overrides.css` alone.

### 1.7 A performance lead that did not survive scrutiny (recorded so nobody re-chases it)
The homepage ships a `<picture>` under a `.hero-art` wrapper whose single `<source>` has no
`media`, which looks like a mobile rule being shadowed. It is not: `.hero-art{display:none}`
outside `@media (max-width:768px)`, so on a phone the wrapper is shown and the source is the
**only** candidate. Measured: exactly one hero image request on `/` at 390
(`hero-poster-cake.webp`, start 217 ms, end 1553 ms), no `head_desktop.avif` at phone
widths (its preload is correctly `media="(min-width:769px)"`). No finding.

### 1.8 LCP element and CLS on `/` (new precision)
LCP element is `img` — `img/hero-poster-cake.webp`, 790×1087 intrinsic, box 390×537 at
`y=0`, `fetchpriority=high`, explicit `width`/`height`. FCP ≈ LCP (1400 vs 1700 ms median),
i.e. the only remaining gap is the hero image itself. CLS 0.0099 from **2** shifts, the
second at 2489 ms moving `.hero-actions`, `.hero-features`, `.hero-sub-4`, `.hero-trust`
up 25 px together — one bounding box, not scattered CLS. `meringue-roll` CLS 0.

### 1.9 Cart reachability, re-counted from the DOM (tightens §1.1)
| Route | `#cartDrawer` | elements calling `openCart()` | reachable at scrollY 0 |
|---|---|---|---|
| `/` | yes | **2** (`#cartBtn` 0×0, `#calcOpenCartBtn` hidden 52×52) | **0** |
| `/prigorody/gatchina/` | yes | **3** (+ legacy `.bottom-nav-item--order`, 0×0) | **0** |
| the other 13 drawer pages | yes | same shape as `/` | 0 |

Reproduced with a **real** saved basket (`{'1:regular::':{qty:2}}` in `localStorage`,
`cartItemCount()===1`): dock button `aria-label="Корзина"` carries badge `1`,
`y=864`, `opacity:0`, `pointer-events:none`, `inert`, `body.mc-nav-veiled`; unchanged at
300 px; visible at `y=776` from ~480 px of scroll. Burger menu 20 items, **0** cart entries.
Scope is exact now: the **15** pages that have `#cartDrawer` (`/` + 14 suburbs). The other
15 pages have no cart at all and their order path is WhatsApp — they must not be counted.
Screenshots `08-mobile-cart-badge-on-veiled-dock-390.png` (top) and
`09-mobile-dock-revealed-390.png` (700 px) were added.

### 1.10 Nine of the ten selling pages do have a first-viewport CTA
`/meringue-roll/` shows `ЗАКАЗАТЬ → #order` (87×44) in the sticky header; the six lean
landings show `lp-btn lp-btn-primary — «НАПИСАТЬ В WHATSAPP»`; `/svadebnye-torty/` shows
`«УТОЧНИТЬ ДАТУ СВАДЬБЫ ↗» → #wedDateForm`. Only `/` and the suburb pages rely on the dock.
The cart finding is therefore about *returning buyers on 15 pages*, not about "no ordering
path on the site".

## Waves 4–9 (2026-12-02, later in the same session)

| wave | artefact | result |
|---|---|---|
| 4 | `WAVE4-cross-repo.md` | claims vs artefacts — **negative**: no `aggregateRating`/`Review` on any of 30 pages, «5 Сертификатов» = 5 documented courses, six prices with no drift, 101/101 FAQ answers visible; VCM op-index measured (54 944 B, 6 362 words) |
| 5 | (in `REPORT.md` §6) | scope-vs-claim pattern across three guards |
| 6 | AuditRepo `incoming/probit/` | this repository's own weight: 3 261 files / 150.6 MB |
| 7 | School `WAVE3-accents.md` | 214 unaccented French occurrences, 28 articles self-inconsistent |
| 8 | `WAVE5-reviews.md` + `reviews-census.json` | 8 review cards, **40/40 five stars**, 4 undated, Яндекс dates out of order, duplicated on 15 pages |
| 9 | `WAVE6-gallery-responsive.md` + `gallery-responsive-census.json` | `/gallery/` double-fetches hero (AVIF preload + WebP paint), 0 `srcset`, 706 KB images on mobile |

## Post-anchor recheck (2026-12-02, end of session)

- `FedorMilovanov/Milovi_Cake` `main` = **`025b9b24`** (2026-12-02T17:52:20Z) — unchanged since the
  audit anchor. Deploy run for that exact SHA succeeded (2026-12-02T18:09:07Z; build → deploy →
  "prove live release"), so production is that tree.
- `FedorMilovanov/Milovi_School` `main` = **`9a0b52e6`** (2026-11-28) — unchanged; deploy run for
  that SHA succeeded (2026-11-28T10:11:11Z, all five jobs including "Prove live domain serves this
  commit").
- Sandbox shell egress to `milovicake.ru` / `french.milovicake.ru` closed mid-session with
  `SSL_ERROR_SYSCALL` (rc 35), so the live `release.json` could not be re-read directly. The
  recheck above uses the public API and the successful live-proof workflow for the same SHA; that is
  weaker than a direct `release.json` read and is labelled as such, not as a live snapshot.
