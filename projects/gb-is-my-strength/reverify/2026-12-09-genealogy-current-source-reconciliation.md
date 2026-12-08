# Genealogy current-source reconciliation — 2026-12-09

Product main `bf6e40b3f0a697a1e4cb01662c648963018466aa`, read directly via GitHub contents API. Historical source receipts [#672](2026-12-06-genealogy-abraham-chronology-source-divergence.md) and [#670](2026-12-05-genealogy-wave4-relation-evidence.md) are preserved unchanged. No Product writes, generator or browser execution, production or editorial release claim.

## Chronology

Both v1 `36d5e5e33e943810596a9142a366f79b1aeb6e66` and publishable persons `737f51368c0fb4deba90e76a847fea63e93dab33` contain Terah 1878/2083 (ageAtSon 70), Abram 1948/2123, Isaac 2048/2228, Jacob 2108/2255. G07 sidecar `b8bfb9611224103e3e4c059ef21ac876d745822c` anchors Abraham 2008, covenant 2083, Jacob Egypt 2298. Thus Abram's age-75 departure would be 2023, 60 years before Terah dies; the declared synchronization requires the 2083 departure. Keep one current MASTER defect, preserve Terah's ageAtSon semantics, and use the canonical generator after owner coordination. Original #2450 ownership boundary is historical, not an instruction to wait for an already released scope.

## Relation evidence

Parsed all records from `data/genealogy/v2/publishable/relations.json` blob `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9`, grouped by authority + evidence.refsStatus. Meta blob `082be2b9140b6fc3bf9c142c0677baa46104b87d` independently agrees.

| Authority | Reviewed | Pending |
|---|---:|---:|
| explicit-field | 53 | 105 |
| children-index | 12 | 0 |
| reciprocal spouse | 9 | 1 |
| qualified legal | 1 | 0 |
| Total | 75 | 106 |

181 total, 170 parent, 10 spouse, 1 legal, 74 direct-scripture. Historical checkpoints 42/139 and 54/127 are not overwritten. Raw name debt not remeasured; G01/G02 not closed.

MASTER arithmetic before admission: 8/4/1/25/0 = 38 (counted actual active rows). After admitting only the still-current chronology row: 9/4/1/25/0 = 39. No other owner disposition changed.
