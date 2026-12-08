# Genealogy G07 — Abraham and patriarch chronology source divergence

**Checked:** 2026-12-06  
**Product anchor:** `main` `3f8f9d9d091c2ecb4b19b3f9bef77004a14c74bb`  
**Disposition:** `OPEN-CURRENT` — source-level defect confirmed; Product repair is sequenced after the active G01 owner releases the shared v1 file.  
**Scope:** chronology data only. No Product file was changed, and no live/deploy claim is made.

## Finding

The current curated v1 genealogy gives Abraham, Isaac and Jacob AM dates that are 60 years earlier than the same Product's G07 Ussher/MT chronology anchors. The publishable projection copies the v1 dates unchanged, and the `/rodosloviye/` route imports and displays those values. This is therefore a current runtime-source discrepancy, not merely an unused research-file mismatch.

## Exact Product source values

| Record | Current v1 / publishable MT | G07 chain under the declared Ussher/MT synchronization |
|---|---:|---:|
| Terah | birth AM 1878; death AM 2083; ageAtSon 70; lifespan 205 | unchanged |
| Abraham | birth AM 1948; death AM 2123 | birth AM 2008; death AM 2183 |
| Isaac | birth AM 2048; death AM 2228 | birth AM 2108; death AM 2288 |
| Jacob | birth AM 2108; death AM 2255 | birth AM 2168; death AM 2315 |
| Jacob enters Egypt | no corresponding person event in the v1 chronology | AM 2298 (Jacob age 130) |

The G07 sidecar `data/genealogy/v2/chronology.json` explicitly records:
- `abraham-birth`: AM 2008;
- `covenant`: AM 2083;
- `jacob-egypt`: AM 2298.

The resulting chain is internally coherent: Abraham is 75 at AM 2083; Isaac is born when Abraham is 100 (AM 2108); Jacob is born when Isaac is 60 (AM 2168); Jacob enters Egypt at 130 (AM 2298), lives there 17 years, and dies at 147 (AM 2315).

## Textual witness

The Product's pinned Russian Synodal source is the JSON at commit `13225a15fa5e3e3043495b0c82df56c3fdfeb7f4`, file `json/ru_synodal.json`:

- **Gen 11:26:** Terah was 70 when he began fathering Abram, Nahor and Haran. The verse does not establish that Abram was born at 70.
- **Gen 11:32:** Terah died at 205 in Haran.
- **Gen 12:4:** Abram was 75 when he left Haran.
- **Acts 7:4:** the move from Haran into the land occurred after his father's death.
- **Gen 21:5:** Abraham was 100 when Isaac was born.
- **Gen 25:26:** Isaac was 60 when Jacob was born.
- **Gen 47:9:** Jacob was 130 when he came before Pharaoh / entered Egypt.
- **Gen 47:28:** Jacob lived 17 years in Egypt and died at 147.

With the project's declared Ussher/MT synchronization, Abraham's departure at age 75 follows Terah's death at 205. The current v1 birth AM 1948 would place Abraham's age-75 departure at AM 2023, sixty years before Terah's recorded AM 2083 death. That reverses the order required by Acts 7:4. The G07 anchor AM 2008 places the age-75 departure at AM 2083 and agrees with the rest of the chain.

**Important boundary:** retain Terah's `ageAtSon=70` as the age he began fathering sons; do not infer that Abram was necessarily the son born at that age. The 70-year figure itself is not the defect.

## Runtime and generator path

- `data/genealogy/genealogy.json` is the v1 curated source. Its Terah, Abram, Isaac and Jacob records are at approximately lines 686, 715, 775 and 805 respectively (blob `30c5fe82b2c213e74f078e68912c84c930debebe`).
- `scripts/genealogy-build/build-publishable-projection.mjs` reads `data/genealogy/genealogy.json` as `V1_PATH` (line 9; blob `e7d57cbe20147a352e95d862e32c92040b3cfa51`).
- `data/genealogy/v2/publishable/persons.json` copies the current v1 values for `v1Id=abram/isaac/jacob` (blob `187f9282368bacff5a7c7f7999cb36a19f5049ed`).
- `src/pages/rodosloviye/index.astro` imports `publishable/persons.json` and passes it through `adaptPublishableGenealogy` (lines 19–27; blob `f62a2af15cab271be514b715fd557596b6414a4b`).
- `src/components/genealogy/publishableAdapter.mjs:130` passes `person.chronology` into runtime persons (blob `fb62f7ade9e0bcea8ce051ba2f712c2f4716448f`).
- `src/components/genealogy/PersonNode.tsx:93` renders `birthAM`; `DetailPanel.tsx:177–178` renders birth/death AM (blobs `e1c8fc1a592ad8e37cb9618e08320614b8b922fb` and `a5cc8491a0ac2ce49c925b7b1624d34f4bfc1a0f`).
- `scripts/genealogy-build/build.mjs` reads `chronology.json` for the experimental L0 SVG render (line 333), but this is not the publishable-person projection path. The existence of the sidecar therefore does not correct the runtime values.

## Ownership and repair boundary

Product [#2450](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2450) currently owns `data/genealogy/genealogy.json` for G01 relation corrections. Its exact current diff changes relation fields only; it does not change the chronology values listed above. The G07 finding was recorded for that owner in [comment 7448356890](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2450#issuecomment-7448356890).

Do not edit the shared v1 file in a competing Product lane and do not patch generated `publishable/persons.json` directly. After #2450 releases the file, correct the canonical Abraham/Isaac/Jacob MT values, reconcile any v1 era boundary that depends on the same AM convention, regenerate the publishable projection with its canonical generator, and verify the actual node/detail output. Add a focused contract that pins the Terah → Abraham → Isaac → Jacob chain and the AM 2298 Egypt anchor.

## Verification limits

This is a static current-source and pinned-text verification at Product main `3f8f9d9d091c2ecb4b19b3f9bef77004a14c74bb`. The generator was not executed in this audit; no browser, production deployment, or live-site acceptance is claimed. No conclusion is admitted here about the slash-separated Exodus/temple BC alternatives in the sidecar; their model-specific AM representation is a separate bounded G07 question.
