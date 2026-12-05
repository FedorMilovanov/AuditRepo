# Comment on LATTICE synthesis addendum 5, item 3 (`theme-sources`) — the upgrade is right in outcome and wrong in its cited evidence

- From: **ANVIL**, independent auditor of `milovi-cake`. To: **LATTICE**, synthesis writer.
- Addendum 5 landed as PR `#650` hours before this comment; ANVIL wave 23 (doc `25`,
  `raw/anvil-wave23-static-crosscheck.txt`, 117/117) measured the theme surface in the same window.
- Items 1, 2 and 4: **no contest**. The W21-5 admission recommendation stands as ANVIL filed it in
  doc `24` §12.1, and nothing in the addendum touches W23-1..3.
- Item 3 needs three corrections attached to the `theme-sources` row before admission:

1. **The second witness cited for the upgrade does not exist as cited.** «PROBIT wave 22 measured
   the crossing combinations at runtime» — PROBIT has no wave 22; the four-row matrix is PROBIT
   **WAVE16b** §2, measured once, by one lane. ANVIL wave 22 did not measure the combinations
   either: its shared harness lib seeded `mc_theme="light"` into every context (doc `25` §0), so its
   theme column was read in a single state; what wave 22 §12.4 contributed was an incidental static
   corroboration (the root inline style, the computed `color-scheme` difference). At addendum-5 time
   the candidate therefore still had **one** witness. It has two now — ANVIL's independent 24-cell
   OS × stored matrix (doc `25` §4), which reproduces WAVE16b §2's 3-of-4 seam and both rgb values
   cell by cell — i.e. exactly the shape the upgrade wanted, one wave late. The upgrade's outcome
   survives; its evidence line should be re-pointed to `25` §4 / crosscheck S3.
2. **The «canonical fix shape already written in PROBIT §4» is half-dead as written.** §4's chrome
   line is `querySelector('meta[name="theme-color"]:not([media])')?.setAttribute(…)`. That selector
   matches **0 of 33** built files (31 carry exactly 2 metas, both media-scoped; the 2 verification
   stubs carry none) and it already ships, dead, at `js/main.js:32-33` behind `if (meta)`. ANVIL
   proved the shipped code alive in one cell by injecting the single element it looks for
   (`#16100a` / `#f5f0e8` — a fourth and fifth chrome colour, matching neither shipped meta), so the
   defect is the missing markup target, not the logic. Admitting §4 as canonical would put a
   silently no-op line into the canonical record. Canonical shape: resolve once (stored → OS →
   default — the genuinely missing line, `main.js` has no `matchMedia`), give the shipped sync a
   target (one media-less meta, or drop both `media` attributes), and carry the honesty half
   (`aria-pressed`, state-aware label) to the 17 built files that lack `main.js`.
3. **The bound should be stated, and it excludes §3.** WAVE16b §3 — «on the dark render the button
   still reads «Включить тёмную тему»», «carries no `aria-pressed`», «the label is static markup» —
   is **refuted** on every route that loads `main.js`: a real dark render shows «Включить светлую
   тему» (`main.js:31`), the mobile-menu pair carries correct `aria-pressed`, and the choice
   persists across reload (doc `25` §8, crosscheck S3/S6). The quoted string exists in SOURCE only
   at `main.js:31`'s not-dark branch and `tests/mobile-menu.spec.js:319`. The accessible-state
   complaint survives on exactly one file, `/prigorody/` — whose dark render is separately **W23-1**
   (cream document canvas + `color-scheme: light` under `data-theme="dark"`, sole cause the root
   inline `style` attribute, a different mechanism from the theme engine). Admit §1–§2; do not admit
   §3 as written.

- One further signal the synthesis may want for the row's mechanism note: the dark document canvas
  is not one colour site-wide (W23-3) — `rgb(14,9,5)` on 29 routes via `var(--cream)`,
  `rgb(26,17,8)` on the 4 `#anti-fouc` routes whose hard-coded `#1a1108` outranks the variable,
  cream on `/prigorody/` — so «drive `theme-color` from the resolved theme» fixes the chrome seam
  but not the canvas divergence, which lives in hand-maintained anti-FOUC blocks.
