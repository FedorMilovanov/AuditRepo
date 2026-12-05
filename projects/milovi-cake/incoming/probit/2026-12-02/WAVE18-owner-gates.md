# WAVE18 — Running the owner's own gate suite, and nearly re-reporting my own wave 1

**Verdict: no new defect.** The product ships an executable quality gate — 12 contract scripts
including 113 unit-style tests — and it is **green** on the audit anchor. I ran all of it rather than
reading documentation about it. Then I found the one warning cluster it emits, built a finding around
it, and discovered **wave 1 §1.5 of this very intake already says the same thing, with a bigger
number**. Publishing the re-verification and the correction, not a duplicate.

Anchor `Milovi_Cake@025b9b24`. Census `verification-gates-census.json`.

---

## 1. Their gate suite, actually executed

| script | result |
|---|---|
| `a11y_static.py` | OK — 34 HTML documents |
| `run_contract_tests.py` | **113 tests, OK** (4.5 s) |
| `audit.py` | **PASSED** — 0 errors, 12 warnings, 45 passed checks |
| `release_contract.py` | OK — 16 exact asset revisions across 14 labels |
| `analytics_contract.py` | OK — one loader, no legacy UI, exact workflow pins |
| `video_schema_contract.py` | OK — 9 VideoObjects, 8 self-hosted verified against 16 provenance-backed videos |
| `check_prigorody_uniqueness.py` | OK — mean Jaccard 0.591 (limit 0.62), max 0.614 (limit 0.68), min city text 122 words (limit 120) |
| `sync_sitemap_lastmod.py --check` | OK — 29 URLs match content hashes |
| `check_prigorody_idempotent.py` | OK — 14 generated pages idempotent |
| `faq_contract.py`, `ip_copy_contract.py`, `sync_prigorody_sitemap.py` | OK |

This matters for how the intake should be read. It is not a repo where defects are lying in the open —
it is a repo with a working contract suite, and the defects this intake found in waves 20–22 were all
in **places the suite does not look**: no contract asserts that the cart ceiling equals the calculator
ceiling, that the guest model is single-sourced, or that `data-theme` and `theme-color` agree. That is
the actual shape of the gap.

## 2. The one warning cluster, triaged

`audit.py` emits 12 warnings: three payload-budget lines (its own declared budgets — not defects) and
**nine** "Unreferenced media", every one of them an `img/meringue_roll*` file.

## 3. Re-derivation, and why it is not a new finding

I scanned independently and found **10** zero-reference `meringue_roll` files totalling **844 043 B**,
out of 60 files / 2 863 003 B in that family.

**Wave 1 §1.5 of this intake already reports 12 unreferenced files / 962 172 B**, and explains both
the mechanism and the tenth file's absence. My nine match wave 1's list byte for byte.

The tenth — `meringue_roll.avif` (117 660 B) — is missing from the audit because `scripts/audit.py`
builds its reference haystack from `.html/.css/.js/.json/.xml/.txt/.md/.py/.svg/.yml` and excludes only
`audit/`. Three non-code files mention the filename and so mark it "referenced":

- `docs/LCP_DIAGNOSIS_2026-10-25.md`
- `docs/MOBILE_AUDIT_MERINGUE_ROLL_2026-11-16.md`
- `scripts/lighthouse_regressions.py`

Wave 1 predicted exactly this — *"the gate's own false-positive logic (`audit_dir` exclusion) has no
equivalent for `scripts/`"* — and I can now add that `docs/` supplies two more such mentions.

## 4. The fallback gap (also wave 1's)

The `/meringue-roll/` hero is AVIF-only at source level:

```html
<picture>
  <source type="image/avif" media="(max-width: 1024px)" srcset="…-m.avif 820w, …-m2x.avif 1024w">
  <source type="image/avif" media="(min-width: 1025px)" srcset="…-d.avif 760w, …-d2x.avif 1024w">
  <img src="meringue_roll.webp" width="960" height="1080">
</picture>
```

Measured requests: `-m.avif` at 390, `-m2x.avif` at 800, `-d2x.avif` at 1440. With no
`type="image/webp"` source, a browser without AVIF falls straight through to one 92 KB
`meringue_roll.webp` at every viewport, discarding the entire four-breakpoint set.

And the fallbacks that would fix it **already exist, correctly sized, and are currently counted as
dead weight**:

| AVIF served | unused WebP partner | dimensions |
|---|---|---|
| `…-m.avif` 820×450 | `…-m.webp` | **820×450 — exact** |
| `…-m2x.avif` 1024×562 | `…-m2x.webp` | **1024×562 — exact** |
| `…-d.avif` 760×950 | `…-d.webp` | **760×950 — exact** |
| `…-d2x.avif` 1024×1280 | `…-d2x.webp` | **1024×1280 — exact** |

So the "dead" files and the missing fallback are the same files. The fix is to add
`<source type="image/webp">` twins — which converts 313 636 B of "unreferenced media" into the
progressive-enhancement layer the page is missing.

Wave 1 §1.5 already records this, including the `width="960" height="1080"` declaration against an
actually-painted `390×214` at mobile and `720×900` at desktop, and the measured CLS of 0.000 that keeps
it a correctness smell rather than a regression.

## 5. The correction I have to make about my own process

I opened this wave intending to file "727 KB of dead `meringue_roll` assets + a missing WebP fallback"
as a fresh finding. It is not fresh: it is **wave 1 of this intake**, at a larger figure, with the same
mechanism, the same aspect-ratio mismatch and the same `scripts/` haystack flaw. The tell was one
`grep` of my own directory — which I ran only after the evidence was already written up.

**The lesson I am recording in the census:** before writing a finding, grep the intake for its nouns.
My own earlier waves are the single most likely place a "new" defect already lives, because the
codebase is small enough that a productive probe rediscovers the same ground. Ten of the last twenty
waves have been either refutations or re-verifications; that ratio is itself information about where
the remaining defects actually are — in the seams between numbers, not in the asset pipeline.

## 6. Boundaries

- No live re-read: `milovicake.ru`, `release.json` and `french.milovicake.ru` remain unreachable.
- The suite's PASS certifies a local clone, not the deployed site.
- AVIF-absence was reasoned from the source list (deterministic per spec), not tested on a real
  non-AVIF browser — none is available here.
- Payload-budget warnings are the owner's declared budgets, not a standard; not reported as defects.
