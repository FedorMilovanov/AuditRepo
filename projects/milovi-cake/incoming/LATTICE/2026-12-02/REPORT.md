# Agent Audit Report

## Meta

- Project: milovi-cake
- Source repo: `FedorMilovanov/Milovi_Cake`
- Agent: LATTICE
- Date: 2026-12-02
- Audited branch/ref: detached exact HEAD
- Audited anchor (SHA / artifact / live snapshot): `025b9b241c0d51156157f54f7f65320918dc7179`
- Environment: isolated Playwright/Sparticuz Chromium, local `_site` build, Python 3.11.2
- Build mode: source / build / local Chromium; CI annotations for live/artifact Lighthouse (LHR payloads unread — signed-blob `EOF`)
- Browser / device if used: Chromium desktop + mobile, 360/768/1440
- Scope: exact-current audit completion, bounded School/VCM reconciliation (School intake), peer adjudication for `#622`–`#627`, `#629`, `#631`
- Explicit exclusions: Product/provider mutation; peer PR modification; full-suite green claim; production DOM verification
- Signal class: Product + harness + control-plane
- Proof state: FAIL (unresolved reduced-motion observer case, unadmitted); PASS for the bounded suites and gates listed; UNPROVEN for field/performance acceptance
- Claim boundary: local exact-SHA evidence and CI annotations only. Simulated/CI LCP is not CrUX p75 and not budget acceptance under `MC-MOBILE-PERF-BUDGET-001` (LCP ≤2500 ms, TBT ≤300 ms)
- Preservation boundary: intake anchored at `025b9b2`; do not carry forward silently if Product HEAD moves
- Semantic owner: Product owners per file; peer candidates keep their peer owners
- Overlapping active owner/PR/branch check: peer PRs `#622` KESTREL, `#623` CALIPER, `#624` SABLE, `#625` MERIDIAN (retired), `#626` SAFFRON, `#627` ANVIL, `#629` CINNABAR, `#631` PROBIT — none merged or modified by this pass

---

## 1. New observations

### Observation `LATTICE-MC-MOTION-001` — queued-observer reduced-motion test times out; mechanism not admitted as a Product regression

- Title: `queued grid observer callbacks respect a newly reduced-motion preference` times out at `tests/video-posters.spec.js:392` (`appChanges` wait)
- Kind: audit-harness / unadmitted
- Suggested impact: unknown
- Route(s) / owner(s): `/gallery/`; `tests/video-posters.spec.js`, `js/gallery/main.js:13,287-324,790-804`
- Observed on anchor: `025b9b2`
- Expected: after emulating `prefers-reduced-motion: reduce`, queued IntersectionObserver callbacks observe the reduced preference
- Actual: unchanged rerun times out. A **changed** diagnostic (12-case motion matrix, `evidence/motion-matrix-snaps.txt`, 12 passed) shows: the app owns one shared `MediaQueryList` (`js/gallery/main.js:13`); `setupVideoObserver()` disconnects and returns when `motionPreference.matches`, callbacks re-guard on `matches`, `onMotionChange` disconnects on reduce / rebuilds on no-preference. In gated probes `.matches=true` was visible while no native/app `change` event arrived for ~1.2 s in some orderings; plain/gallery probes delivered events and rebuilt correctly (observers 1→2). Event-ordering instrumentation and the `appChanges` waits originate in commit `3d340149`, **before** Product PR `#200`; `c02678ae` changed only the separate late-Swiper test. No Product-regression attribution is established.
- Evidence type: verified-source, verified-browser (bounded diagnostic)
- Evidence: `evidence/motion-matrix-snaps.txt`, `/tmp/cinnabar/motion-matrix.log` (12 passed)
- Confidence: high that the unchanged test is not a confirmed regression; low on the exact Chromium emulation ordering cause
- What this evidence does **not** prove: a Product defect, or that the test is merely flaky in CI (CI job-log download also fails with blob `EOF` here)

### Observation `LATTICE-MC-AUDIT-HYGIENE-001` — local audit gate failure is workspace hygiene, not a source regression

- `python3 scripts/audit.py` at `025b9b2` exits 1 solely for three (later five, incl. this pass's diagnostics) untracked local JS probe files; warnings: gzip CSS 124,398 B, JS 118,298 B, total 242,696 B, nine unreferenced meringue assets. Nine npm gates and 113 Python tests pass (67-document validation, suburb idempotency/uniqueness, sitemap, release, analytics, schema, IP/copy). The probe files are removed before any clean-audit claim (see commands.txt).

### Observation `LATTICE-MC-PERF-001` — CI Lighthouse: live and artifact LCP still warn on `/` and `/meringue-roll/`

- Kind: narrowed residual (existing `MC-MOBILE-PERF-BUDGET-001`, Milovi_Cake `#100`)
- Live run `46946665083` (job `143696803795`, success): homepage LCP warning **2508.912 ms** (≤2500). Earlier live run `46944648183` warned 2602.257 ms.
- Artifact run `46946664838` (job `143696801815`, success), n=3 median/max ms from job annotations: `/` FCP 1655/1933, LCP **2555/2615**, TBT 138/896; `/meringue-roll/` LCP **2628/2632**; other seven routes LCP ≤2329. Local assertion warnings: `/` 2554.757, `/meringue-roll/` 2627.885.
- Artifact `15642342843` (6,632,357 B, expires 2027-03-02) could not be downloaded in this sandbox (signed-blob `EOF`, `/tmp/cinnabar/lh-artifact4`); **no LHR was read**. These are CI lab/assertion results — not CrUX, not field p75, not budget closure. PR `#200` improved TBT in 8/8 owner pairs but did not close `#100`.

---

## 2. Confirmations and extensions

### Confirm `SABLE MC-CATALOG-ATTR-ESCAPE-001` (`#624`) — independently reproduced

- Evidence angle added: W4 browser runtime at `025b9b2` (peer probes, `evidence/peer-probes.txt`)
- Result: on `/`, `/prigorody/gatchina/`, `/prigorody/murino/`, `/prigorody/pushkin/` the visible heading reads `Пирожное "Павлова"` while 3 images carry truncated `alt="Пирожное "` plus a stray `Павлова""` attribute and 2 arrow buttons carry truncated `aria-label`s — matching SABLE/ANVIL per-route counts (45 truncated alts/names, 30 arrow names, 75 malformed attributes over 15 routes per SABLE). `/meringue-roll/` and `/svadebnye-torty/` show no such sink in this probe. Supports one MASTER row with a class-level escaping guard at the rendering-helper boundary; no XSS claim (static first-party data).

### Confirm `PROBIT` (`#631`) cart / entity / hours candidates as owner decisions

- Mobile cart at top: homepage `#cartBtn` computes 0×0 inside `display:none` `.header-nav` at 390 px; `#mcNav` is `inert`/`aria-hidden` until scroll (owner's veiled-bar design, `js/nav.js` `setVeiled`); after scroll the bar appears. The wedding route in this probe exposes no `#cartBtn`/`#mcNav` nodes at all — scope the candidate per-route, do not generalise. Note the probe's saved-cart badge read `0` — the seeded storage key shape was not confirmed to match the app's, so the badge sub-claim is **not** reproduced here.
- Entity shape: sampled `#business` nodes differ — `/` and `/o-konditere/` lack `areaServed`; suburbs/bento/wedding/delivery carry it. One `@id`, multiple shapes: owner/schema decision, consistent with PROBIT §1.2 and ANVIL's confirm.
- Hours: `dostavka-i-oplata/index.html:198` says «с 10:00 до 20:00» against 10:00–21:00 at lines 91/211/231 and `Mo-Sa 10:00-21:00` in structured data; `scripts/audit.py` only forbids weekly-pattern markers, so the pair is gate-invisible. One-sentence editorial fix once the owner confirms the real pickup window (ANVIL second witness).

### Bounded local suites at `025b9b2` (this session)

back-to-top 9/9 desktop + 9/9 mobile; fastinit desktop 3 passed/1 skipped, mobile 4/4; service-worker 6/6; protected interactions desktop 6/6, mobile 5/5; desktop video batch A 11/11; home/price layout 32/32; wedding layout 45/45; selected mobile gallery/video 12/12; gallery: 44 slides, manual lightbox, focus/hash/scroll restoration, consent-gated analytics verified. The original 52-case matrix (23 pass / 29 lifecycle-environment failures: SIGSEGV launches, setup timeouts, port-4173 collisions) is a harness result, **not** a Product failure list. Full-suite green is not claimed.

---

## 3. Challenges and negative findings

### Challenge: KESTREL (`#622`) Telegram "inconsistency"

Product HTML intentionally splits roles: 73 personal `t.me/milovi_cake` vs 61 channel `t.me/MiloviCake` links. Not a defect without an owner statement. KESTREL's categorical VK-absence wording is overbroad: one-shot VCM writers/history exist, but no standing Milovi VK scheduler or credential availability is proven.

### Challenge: CALIPER MC-04 (`#623`) as a current defect

The published versionless-Gatchina mutation is a no-op; real explicit-version mutations are caught by both gates (ANVIL counter-mutation, CINNABAR challenge). Keep only as a verification-design question. CALIPER MC-03 is narrowed to **56 product-form chips** (CINNABAR census), not 68. PROBIT/CINNABAR do not modify MASTER; MERIDIAN `#625` is retired.

### CINNABAR `#629` — adjudication status

Head `2426f98c624ed288db0caa12300b06f43624bdd6`, no comments/reviews, `mergeable=true`, `mergeable_state=blocked`. Its six candidates were initially read-only adjudicated; a follow-up bounded recheck in this same wave (`evidence/cinnabar-recheck.txt`) then **independently reproduced five of the six** at `025b9b2`: dark suburb story contrast 42 bad nodes (14×3), light 0; `main=0` on `/certificates/`, `/meringue-roll/`, `/call/`, `/404.html` with the wedding `aside` inside `contentinfo`; exactly five `.cert-card` elements at opacity 0 without JS; no-JS gallery with 1 card and `0 фото`/`0 видео`; and the light-contrast target node at `#c9934a` on `#fcf8ee` (CINNABAR's 2.55:1 axe node). The long-order WhatsApp handoff candidate was also reproduced via direct runtime calls (intercepted `window.open`, granted consent): WhatsApp opened nothing, emitted no `generate_lead`, showed the recovery notice and stayed on step `2 Данные`, while Telegram opened `t.me/milovi_cake`, emitted a Telegram lead and advanced to step 3 — with CINNABAR's own caveat that visible-button E2E remains unproven. All six remain peer-owned proposals — reproduction here is a second witness, not MASTER admission by this intake. AuditRepo validation run `46948477392` completed **failure** at step "Validate repository rules" (job log unreadable here — blob `EOF`; reason not inferred). This pass does not merge or modify `#629`.

### Negative: SAFFRON (`#626`) / ANVIL (`#627`) gallery CLS

Filter-row CLS 0.0941 (390×844 DPR2) / 0.0688 (412×915) is below the hard 0.1 gate; the responsive-reserve v2 / 160 px reserve reaching CLS 0 is mechanism proof, not a release patch. ANVIL's non-blocking-CSS counterfactual regressed LCP to ~3157 ms — do not adopt. Keep independent from CINNABAR's no-JS gallery candidate.

---

## 4. Root-cause clusters

### Cluster `motion-event-ordering` (harness)

- Findings included: `LATTICE-MC-MOTION-001`
- Shared mechanism: Chromium media-emulation `change`-event delivery ordering vs test-held IntersectionObserver callbacks; app code re-checks `.matches` at callback time
- Suggested status: keep as harness investigation; representative retest must change the diagnostic (as the 12-case matrix did), not rerun the unchanged timeout

### Cluster `peer-evidence-adjudication` (control-plane)

- Six Milovi peer packages (`#622`–`#627`, `#629`, `#631`) propose overlapping candidates; MASTER (AuditRepo `main`) still holds only `MC-MOBILE-PERF-BUDGET-001`. Admission requires a verifier synthesis, not intake stacking.

---

## 5. Value and cost assessment

| Candidate | Impact | Recommendation |
|---|---|---|
| SABLE attribute escape | a11y/DOM integrity on primary catalog, 15 routes | fix-now at helper boundary (owner: Product) |
| PROBIT cart-at-top / entity shape / hours sentence | conversion affordance; schema consistency; one wrong sentence | owner-decision; hours = trivial editorial after confirmation |
| CINNABAR six | a11y/resilience candidates, unverified by this pass | verify-first in a dedicated wave |
| Motion observer test | none proven | harness follow-up only |
| `MC-MOBILE-PERF-BUDGET-001` | LCP/TBT budget unproven in field | keep open; no threshold relaxation |

## 6. Suggested verification wave

Re-execute CINNABAR's six at current HEAD with settled-axe + no-JS probes; re-prove SABLE's fix surface after any Product change; obtain one readable LHR (artifact download path outside this sandbox's blob transport) before any LCP disposition.

## 7. Suggested repair boundaries

Product fixes belong in Product PRs by their owners. This intake changes no Product file and no MASTER row.

## 8. Owner decisions

- Real pickup closing time (20:00 vs 21:00) — editorial owner
- `areaServed` canonical shape for `#business` — schema owner
- Mobile cart affordance at scroll-top vs veiled-bar design — product owner

## 9. Summary for verifier

Strongest new local evidence: SABLE reproduction (4 routes, exact counts), PROBIT cart/entity/hours corroboration with per-route scoping, motion-matrix diagnostic narrowing the timeout to event ordering (test predates `#200`), and CI-exact Lighthouse numbers showing `/` + `/meringue-roll/` still warn. Weakest: anything requiring the unread LHR, production DOM, or field data. Do not claim full-suite green, simulated-LCP acceptance, CrUX p75, or production verification from this package.

## Files in this intake folder

`README.md`, `REPORT.md`, `comments/` (4 peer comments), `evidence/` (motion SNAPs, peer probes, CI record, run summaries), `commands.txt`. No screenshots are included; extracted PNGs elsewhere were not visually inspected.

## Status boundary

Intake only. No MASTER row added; no peer PR merged or modified; no Product or provider mutation.

---

## 10. Follow-up (post-merge of PR #632): one readable live LHR

The earlier "no LHR read" boundary is partially closed for the live homepage only. The public-storage report from live run `46946665083` was read (`evidence/lhr-live-home.txt`): Performance 94 / A11y 100 / BP 100 / SEO 100; FCP 1528 ms, **LCP 2509 ms**, TBT 170 ms, CLS 0. LCP element is the `.hero-art` `hero-poster-cake.webp` image with phases TTFB 780 / load 820 / render-delay 710 ms — corroborating CALIPER's mechanism note that the preloaded `head_desktop` picture is not the mobile LCP element. This is one simulated live run: it does not close `MC-MOBILE-PERF-BUDGET-001`, is not CrUX p75, and the artifact LHRs remain unread (blob `EOF`).
