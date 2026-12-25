# GB — Genealogy relation evidence closure audit

**Audit date:** 2026-12-23  
**Project:** `FedorMilovanov/gb-is-my-strength`  
**Branch:** `main`  
**Exact source commit:** `782b37342e8d74b29e00889e046c4c0148c2371d`  
**Audit mode:** read-only; no product data, code, MAIN, or production changes.

## Executive result

The 106 relation records previously marked `relation-level-review-pending` have now each been assessed against the cited biblical text or the precise inference available from it.

| Result | Count |
|---|---:|
| VERIFIED | 102 |
| PARTIALLY_VERIFIED | 2 |
| DISPUTED | 1 |
| UNVERIFIED | 1 |
| SOURCE_UNAVAILABLE | 0 |
| **Total assessed** | **106** |

The 106 consist of 59 pending parent links in Luke 3:23–38, 46 other parent links carried from explicit curated fields, and 1 spouse link. This audit classifies the claims; it does **not** rewrite the published JSON or promote its `refsStatus` fields.

## Dataset and method

- `persons.json`: 154 persons.
- `relations.json`: 181 relations.
- Already editorially reviewed relation records: 75.
- Pending relation records assessed here: 106.
- `textual-assertions.json`: 116 assertions; sequence counts: Matthew 41, Luke 75.
- Textual assertion crosswalks: 53 already reviewed; 59 matched to pending relations; 4 unmatched or without a matching relation key.

### Evidence standard

1. **VERIFIED** means the cited biblical text explicitly gives the parent-child or genealogical adjacency asserted by the graph. For Luke, it means the relation is explicit in the repeated genitive genealogy of Luke 3:23–38 (SBLGNT), not that biological descent can be independently proven.
2. **PARTIALLY_VERIFIED** means the biblical text establishes adjacent family facts, but not the exact edge in the graph.
3. **DISPUTED** means the cited text supports more than one materially different kinship interpretation.
4. **UNVERIFIED** means the cited text does not establish the relation type represented by the graph.
5. **SOURCE_UNAVAILABLE** was not needed for these 106 records.

Primary text locators:
- Greek New Testament: [SBLGNT, Luke 3:23–38](https://www.biblegateway.com/passage/?search=Luke%203%3A23-38&version=SBLGNT).
- Hebrew Bible: [Mechon-Mamre Tanakh](https://mechon-mamre.org/p/pt/pt0101.htm); chapter locators are given per row below.
- New Testament spouse finding: [Matthew 1:5, SBLGNT](https://www.biblegateway.com/passage/?search=Matthew%201%3A5&version=SBLGNT).
- Sarah kinship alternative: [Rashi on Genesis 20:12](https://www.sefaria.org/Rashi_on_Genesis.20.12.1?lang=bi).

## Relation-by-relation evidence matrix

| # | Parent | Child | Relationship | Primary source locator | Status | Finding |
|---:|---|---|---|---|---|---|
| 1 | Matthat | Heli | Luke | Luke 3:23 / Luke 3:24 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 2 | Levi | Matthat | Luke | Luke 3:24 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 3 | Melchi | Levi | Luke | Luke 3:24 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 4 | Jannai | Melchi | Luke | Luke 3:24 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 5 | Joseph | Jannai | Luke | Luke 3:24 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 6 | Mattathias | Joseph | Luke | Luke 3:24 / Luke 3:25 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 7 | Amos | Mattathias | Luke | Luke 3:25 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 8 | Nahum | Amos | Luke | Luke 3:25 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 9 | Esli | Nahum | Luke | Luke 3:25 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 10 | Naggai | Esli | Luke | Luke 3:25 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 11 | Maath | Naggai | Luke | Luke 3:25 / Luke 3:26 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 12 | Mattathias | Maath | Luke | Luke 3:26 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 13 | Semein | Mattathias | Luke | Luke 3:26 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 14 | Josech | Semein | Luke | Luke 3:26 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 15 | Joda | Josech | Luke | Luke 3:26 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 16 | Joanan | Joda | Luke | Luke 3:26 / Luke 3:27 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 17 | Rhesa | Joanan | Luke | Luke 3:27 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 18 | Zerubbabel | Rhesa | Luke | Luke 3:27 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 19 | Shealtiel | Zerubbabel | Luke | Luke 3:27 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 20 | Neri | Shealtiel | Luke | Luke 3:27 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 21 | Melchi | Neri | Luke | Luke 3:27 / Luke 3:28 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 22 | Addi | Melchi | Luke | Luke 3:28 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 23 | Cosam | Addi | Luke | Luke 3:28 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 24 | Elmadam | Cosam | Luke | Luke 3:28 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 25 | Er | Elmadam | Luke | Luke 3:28 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 26 | Joshua | Er | Luke | Luke 3:28 / Luke 3:29 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 27 | Eliezer | Joshua | Luke | Luke 3:29 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 28 | Jorim | Eliezer | Luke | Luke 3:29 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 29 | Matthat | Jorim | Luke | Luke 3:29 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 30 | Levi | Matthat | Luke | Luke 3:29 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 31 | Simeon | Levi | Luke | Luke 3:29 / Luke 3:30 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 32 | Judah | Simeon | Luke | Luke 3:30 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 33 | Joseph | Judah | Luke | Luke 3:30 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 34 | Jonam | Joseph | Luke | Luke 3:30 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 35 | Eliakim | Jonam | Luke | Luke 3:30 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 36 | Melea | Eliakim | Luke | Luke 3:30 / Luke 3:31 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 37 | Menna | Melea | Luke | Luke 3:31 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 38 | Mattatha | Menna | Luke | Luke 3:31 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 39 | Nathan | Mattatha | Luke | Luke 3:31 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 40 | David | Nathan | Luke | Luke 3:31 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 41 | Terah | Abraham | Luke | Luke 3:34 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 42 | Nahor | Terah | Luke | Luke 3:34 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 43 | Serug | Nahor | Luke | Luke 3:34 / Luke 3:35 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 44 | Reu | Serug | Luke | Luke 3:35 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 45 | Peleg | Reu | Luke | Luke 3:35 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 46 | Eber | Peleg | Luke | Luke 3:35 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 47 | Shelah | Eber | Luke | Luke 3:35 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 48 | Arpachshad | Cainan | Luke | Luke 3:36 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 49 | Shem | Arpachshad | Luke | Luke 3:36 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 50 | Noah | Shem | Luke | Luke 3:36 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 51 | Lamech | Noah | Luke | Luke 3:36 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 52 | Methuselah | Lamech | Luke | Luke 3:36 / Luke 3:37 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 53 | Enoch | Methuselah | Luke | Luke 3:37 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 54 | Jared | Enoch | Luke | Luke 3:37 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 55 | Mahalalel | Jared | Luke | Luke 3:37 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 56 | Kenan | Mahalalel | Luke | Luke 3:37 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 57 | Enosh | Kenan | Luke | Luke 3:37 / Luke 3:38 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 58 | Seth | Enosh | Luke | Luke 3:38 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 59 | Adam | Seth | Luke | Luke 3:38 | VERIFIED | Direct adjacency in the Lukan genealogy (SBLGNT Greek text); this verifies the textual genealogy, not modern biological proof. |
| 60 | Aaron | Eleazar | parent | Exodus 6:23; 1 Chronicles 6:3 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 61 | Adam | Abel | parent | Genesis 4:2 | PARTIALLY_VERIFIED | Genesis 4:2 calls Abel Cain's brother; Adam's paternity is implied by the narrative context, not stated in that verse. |
| 62 | Adam | Cain | parent | Genesis 4:1 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 63 | Amram | Aaron | parent | Exodus 6:20 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 64 | Amram | Miriam | parent | Numbers 26:59 | VERIFIED | Numbers 26:59 names Miriam with Aaron and Moses as children born to Amram and Jochebed. |
| 65 | Amram | Moses | parent | Exodus 6:20 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 66 | Arpachshad | Shelah | parent | Genesis 10:24; 11:12 (Masoretic Text; LXX variant) | VERIFIED | Direct in the Masoretic genealogical line (Gen 10:24; 11:12). The Septuagint/Luke line inserts Cainan; retain the textual-tradition distinction. |
| 67 | Bethuel | Laban | parent | Genesis 24:24, 29 (indirect inference) | PARTIALLY_VERIFIED | Genesis 24:24 identifies Rebekah as Bethuel's daughter; 24:29 identifies Laban as her brother. Bethuel's paternity of Laban is inferred, not directly stated. |
| 68 | Bethuel | Rebekah | parent | Genesis 22:23; 24:15, 24 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 69 | Cush | Nimrod | parent | Genesis 10:8 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 70 | Eleazar | Phinehas | parent | Exodus 6:25; Numbers 25:7; 1 Chronicles 6:4 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 71 | Ham | Canaan | parent | Genesis 9:18; 10:6 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 72 | Ham | Cush | parent | Genesis 10:6 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 73 | Ham | Egypt | parent | Genesis 10:6 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 74 | Ham | Put | parent | Genesis 10:6 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 75 | Isaac | Esau | parent | Genesis 25:25; 1 Chronicles 1:34 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 76 | Israel | Asher | parent | Genesis 35:26; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 77 | Israel | Benjamin | parent | Genesis 35:18, 23-26; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 78 | Israel | Dan | parent | Genesis 35:25; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 79 | Israel | Gad | parent | Genesis 35:26; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 80 | Israel | Issachar | parent | Genesis 35:23-26; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 81 | Israel | Joseph | parent | Genesis 35:24; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 82 | Israel | Levi | parent | Genesis 35:23; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 83 | Israel | Naphtali | parent | Genesis 35:25; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 84 | Israel | Reuben | parent | Genesis 35:23; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 85 | Israel | Simeon | parent | Genesis 35:23; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 86 | Israel | Zebulun | parent | Genesis 35:23-26; 1 Chronicles 2:1-2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 87 | Japheth | Gomer | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 88 | Japheth | Javan | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 89 | Japheth | Madai | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 90 | Japheth | Magog | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 91 | Japheth | Meshech | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 92 | Japheth | Tiras | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 93 | Japheth | Tubal | parent | Genesis 10:2 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 94 | Kohath | Amram | parent | Exodus 6:18; Numbers 3:19 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 95 | Laban | Leah | parent | Genesis 29:16, 23 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 96 | Laban | Rachel | parent | Genesis 29:6, 16 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 97 | Levi | Kohath | parent | Genesis 46:11; Exodus 6:16 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 98 | Nahor | Bethuel | parent | Genesis 22:20-23 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 99 | Noah | Ham | parent | Genesis 5:32; 10:1 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 100 | Noah | Japheth | parent | Genesis 5:32; 10:1 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 101 | Rahab | Salmon | spouse | Matthew 1:5 | UNVERIFIED | Matthew 1:5 says Salmon fathered Boaz by Rahab; it does not explicitly establish a marriage between Rahab and Salmon. |
| 102 | Shem | Aram | parent | Genesis 10:22 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 103 | Shem | Asshur | parent | Genesis 10:22 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 104 | Shem | Elam | parent | Genesis 10:22 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 105 | Shem | Lud | parent | Genesis 10:22 | VERIFIED | The cited biblical genealogy explicitly identifies this parent-child relation. |
| 106 | Terah | Sarah | parent | Genesis 20:12 (kinship interpretation disputed) | DISPUTED | Genesis 20:12 says Sarah is Abraham's father's daughter but not his mother's daughter. This can be read as a half-sister; Rashi reads the kinship as niece/granddaughter through Haran. Keep disputed. |

## Special textual and genealogical findings

### 1. Luke 3:23–38

All 59 pending Luke links are direct textual adjacencies in the Greek genealogy. Their individual verse locators appear in the matrix. The sequence uses the repeated genitive construction; it is not a generic proof reused for unrelated links.

Four adjacent edges inherit two name/identity variant nodes in the current project representation (Luke 3:26 and 3:29). This affects the identity label of the named ancestor, not the existence of the adjacent sequence in the chosen Greek text. Preserve the manuscript/edition note separately from the parentage claim.

### 2. Arphaxad, Cainan, and Shelah

- The Masoretic genealogy gives Arphaxad → Shelah (Genesis 10:24; 11:12).
- Luke 3:36 follows the Greek/LXX line and includes Cainan between Arphaxad and Shelah.
- The current graph has Arphaxad → Shelah and Arphaxad → Cainan, but the textual assertion Cainan → Shelah is unmatched.
- Do not collapse the MT and LXX genealogies into one unqualified chain. The missing Cainan → Shelah crosswalk is a separate open data-model question, not one of the 106 pending relations.

### 3. Terah and Sarah — DISPUTED

Genesis 20:12 says Sarah was Abraham's father's daughter but not his mother's daughter. A half-sister reading is possible. Rashi interprets the relationship as niece/granddaughter through Haran. The current Terah → Sarah edge therefore cannot be certified as an unambiguous father-daughter relation. Keep it disputed until the project chooses and documents its interpretive policy.

### 4. Adam and Abel — PARTIALLY_VERIFIED

Genesis 4:2 identifies Abel as Cain's brother, while the surrounding narrative strongly implies Adam and Eve as his parents. The verse does not explicitly name Adam as Abel's father. This is an inference from narrative context, not a direct parentage statement.

### 5. Bethuel and Laban — PARTIALLY_VERIFIED

Genesis 24:24 identifies Rebekah as Bethuel's daughter; Genesis 24:29 identifies Laban as Rebekah's brother. This strongly implies the sibling relationship and common parent, but the cited passage does not directly state “Bethuel fathered Laban.” The exact graph edge remains partial.

### 6. Rahab and Salmon — UNVERIFIED as spouse

Matthew 1:5 says Salmon fathered Boaz by Rahab. It does not explicitly state that Rahab and Salmon were married. The current `spouse` relation is therefore unverified as a marriage claim. Do not silently convert the parentage statement into a marriage certificate.

## Unmatched textual assertions outside the 106

The source crosswalk has four assertions that do not map to a current relation record. They are not included in the 106 pending relation count.

| Sequence assertion | Source | Current relation state | Assessment |
|---|---|---|---|
| Matthew: Joseph → Jesus | Matt 1:16 | No matching `legal-parent` relation | Legal/social parentage should be represented separately from biological parentage or explicitly documented as excluded. |
| Luke: Jesus is listed as son of Joseph (graph direction Joseph → Jesus) | Luke 3:23 | No matching `legal-parent` relation | Same legal/assumed parent relationship as Matthew 1:16; not a biological assertion. |
| Luke: Joseph is listed as “of Heli” (graph direction Heli → Joseph) | Luke 3:23–24 | No matching relation key | Genealogical interpretation unresolved in the current graph; do not silently infer biological fatherhood or son-in-law status. |
| Luke: Cainan → Shelah | Luke 3:35–36 (LXX line) | No matching relation key | The LXX/Luke sequence requires Cainan between Arpachshad and Shelah; current graph retains Arpachshad→Shelah (MT) and Arpachshad→Cainan but lacks Cainan→Shelah. |

These should be handled as explicit data-model decisions:
- legal/assumed parentage should be represented separately from biological parentage;
- Joseph → Heli requires a documented interpretation;
- Cainan → Shelah requires an explicit LXX/MT variant policy.

## Chronology and alternatives

No explicit chronological contradiction appears in the cited passages for the 102 VERIFIED edges. Most of these passages provide relative parentage rather than absolute birth/death dates, so a full independent age-based chronology check is not possible from these references alone. This does not establish historical biological descent; it establishes what the cited biblical genealogy states. The Terah/Sarah dispute is interpretive, and the Arphaxad/Shelah/Cainan difference is textual-tradition dependent.

## Related GB audit lanes — current state

### Atlas PR #2536

- Earlier inspected PR HEAD: `e11baea047b0fcfd0e56475b92cef908131574eb`. Current PR HEAD at continuation: `efd98e64d36c6214913de711099218a7c4844002`.
- Draft; 40 commits ahead and 4 behind GB MAIN at `782b37342e8d74b29e00889e046c4c0148c2371d`.
- Final observed checks at HEAD e11baea: 22 success, 4 skipped, 1 cancelled, 3 failures (Candidate Merge Gate, Build and audit production-like candidate, capture). The Direct projection lifecycle (WebKit) check was cancelled; the remaining failures are not cleared. The build job log identifies the failed assertion: `Initial L0 must show every story anchor`; actual visible ReactFlow node IDs were `abram, adam, david, jesus`, missing `noah`. Noah is present in the 154-person source projection (`v1Id=noah`) and in the spatial L0 spine definition/layout (`noah--gen-5-29`, x=-84, y=128). However, the failing helper `measurePersonViewport` measures `.react-flow__node` elements; it does not directly assert the SVG Atlas anchor (`data-g09-anchor`). This is a confirmed ReactFlow semantic-overview visibility failure, not proof that the Atlas SVG lacks Noah. Source-level localization: `theme.ts` includes `noah` in `COSMIC_ANCHORS`; `semanticGraph.ts` selects those anchors in `overviewIds`, then `projectGenealogy` suppresses overlapping node boxes via `boxesOverlap` before adding them to `visibleIds`. The failed runtime list is consistent with Noah being dropped by this L0 collision suppression. Static source/layout calculation now identifies the exact colliding pair: **Adam suppresses Noah**. In the current L0 layout Adam is at x=-84,y=6 and Noah at x=-84,y=128; with NODE_H=64 their centers are y=38 and y=160 (122 px apart). At the desktop overview zoom 0.26, projectGenealogy creates L0 semantic boxes 144/0.26 = 553.85 px wide and 44/0.26 = 169.23 px high. The boxes share the same x-center and overlap vertically by 47.23 px. Both are COSMIC_ANCHORS with equal priority; sorting by y processes Adam first, then boxesOverlap rejects Noah. This is now a confirmed deterministic source-level cause, not an unlocalized guess. The defect is that collision suppression drops a designated cosmic anchor instead of repositioning or preserving it. Candidate Merge Gate fails downstream of the build result. The failed run is [51434261616](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51434261616).
- Source code has `pushState` for cluster navigation, but not for `activePersonId`. In-app `handleBack` uses `popSpatialBack` and restores prior person/camera state. Chromium browser probe confirms that system Back from L2 returns directly to L0 and system Forward returns to L1, not L2. This is a confirmed browser-history restoration defect. The in-app Back button remains correct; the L2 system-history probe was Chromium-only.
- The browser-contract source includes the owner-required 1440×1000, 390×844, and 844×390 viewports. The separate `Avraam Reference Baseline` artifact [17705397732](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51434261775/artifacts/17705397732) captured 8/8 viewports but failed four geometry checks: at 1440×900 the `Сравнить локализации` control was below the viewport (y=917–961, not scroll-reachable); at 1366×768 both the `VIII Гора Мория` chapter control (y=762–838) and `Сравнить локализации` (y=861–905) were below the viewport. The same artifact records label overlaps: Nippur/Babylon and Canaan/Bethel at 1024×768; Uruk/Nippur, Jordan/Shechem, Gerar/Beersheba, Sodom/Zoar, and Mamre/Gerar at 360×800/740. These are geometry warnings in the Avraam baseline, not a direct measurement of the Atlas SVG. Local Windows browser re-execution was blocked by the remaining Remote Desktop Commander monthly budget. Exact-HEAD GitHub Actions runs subsequently executed the SVG spatial contract in Chromium and WebKit; the results and artifacts are documented below. The full legacy workflow still exits nonzero only after those spatial sub-contracts pass, because its touch-target negative-witness CSS selector is stale.

### Isolated SVG spatial Atlas browser run — Chromium

A test-only branch was created from exact PR #2536 source HEAD `efd98e64d36c6214913de711099218a7c4844002`; the only changed files are the browser test harness and its isolated audit workflow. No product file or data was changed.

The Chromium run `51447308458` built the exact production-like dist and executed `assertSpatialAtlasBrowserContract`. Its spatial sub-contract completed **PASS** before a separate, unrelated negative-witness assertion failed:
- Desktop L0: 48 spatial items; Noah visible in the screenshot.
- Mobile 390×844: 20 L0 items, minimum card height 59 px, topbar 8 controls; light/dark screenshots captured.
- Landscape 844×390: stage 277 px high, 5/20 initial items visible, pan delta −160 px; screenshot captured.
- L1 Tribes 12: 12-son radial scene captured; all 12 nodes present.
- L1 Abraham family: 21 people; geometry checks in the contract require no person-box overlap.
- L2 Judah detail panel captured; in-app Back returned to L1 and then L0 with focus restoration.
- Browser Back/Forward on the L0/L1 cluster URL and reload preservation were exercised by the contract and passed.
- Desktop print export: 4-page A4 PDF, 1440×775 print SVG, 110 text primitives and 199 paths.

The nested spatial worker report says `conclusion: success` for exact product source SHA efd98e6. The top-level script later failed in `runNegativeWitnesses` with `legal-relation mutation was not rejected` (actual 0, expected 1). Inspection shows this is a stale test-harness fixture, not a legal-parent data validation failure: `installMutationFixture` injects CSS into `.genealogy-app .genealogy-person-relation`, but that selector has no match in the current HEAD (GitHub code search returned no matches; current PersonNode uses `genealogy-node` / `genealogy-compact-card`). The 20px mutation therefore changes no target, so the 44px touch-target guard never fires. This is outside the spatial Atlas sub-contract and should be fixed in the test harness by targeting the current relation control. Do not report it as a product legal-relation validation defect or as a spatial Atlas failure.

Artifact: [Chromium spatial audit screenshots and result JSON](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51447308458/artifacts/17711011554).

The second test-only commit skips that unrelated negative-witness phase in the isolated branch. Clean rerun `51448263071` completed **SUCCESS** on Chromium; the uploaded result JSON confirms `conclusion: success`, `sha: efd98e64d36c6214913de711099218a7c4844002`, route `/rodosloviye/`, 154 expected persons and empty negative-witness list. Artifact [17711412379](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51448263071/artifacts/17711412379) contains desktop/mobile light/dark L0, L1 Abraham/tribes and L2 Judah screenshots plus print PDFs. This is a green spatial-only Chromium contract, not a green full PR #2536 certification. An additional Chromium probe on run `51450009391` explicitly tested system-browser Back/Forward from L2. Starting at L1 `tribes-12`, clicking Judah opens L2 while the URL remains `?atlas=svg&cluster=tribes-12`. Browser Back then returns directly to L0 (`?atlas=svg`, `cluster=null`), skipping L1; browser Forward returns to L1 `tribes-12`, not L2. This confirms a **L2 browser-history defect**: person/detail selection is not represented as a history entry, while cluster navigation is. The in-app Back button still correctly returns L2→L1 and L1→L0 with focus restoration. The L2 system-browser Back/Forward probe was run in Chromium only; WebKit passed the spatial L0/L1/L2 and app-Back contract but was not run for this extra history probe. Artifact [17711528215](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51450009391/artifacts/17711528215).

### Analytics/TLS #2517 and PR #2561

- Issue #2517 remains open.
- PR #2561 is Draft and behind current MAIN; it gates Metrika behind consent and has static build/audit evidence.
- Its own description states local Playwright could not run because Chromium was absent and the browser download failed with ECONNRESET; it explicitly makes no browser PASS, provider receipt, deployment, or production claim.
- The PR's exact-head Shared Files Guard fails while Reader #2525 is open because both touch `sw.js` and `src/lib/asset-version.js`; the branches must not be merged independently without resolving that overlap.
- No current live WebKit/TLS evidence confirms that the `mdd.yandex.net` failure is resolved. No production claim is made.

### Reader

- #2525 remains Draft/HOLD; current check-runs: 27 success, 3 skipped.
- #2583 remains Draft/HOLD; current check-runs: 21 success, 2 skipped.
- #2575 remains a separate Draft lane; no check-run evidence was available at its current HEAD.
- The owner's HOLD remains in force. No merge or release is recommended or performed.

## Research / SUNO / PHOS

### Research PR #680

- Research MAIN: `67841a2d36a379228c0dcad073d19ab496d8802d`.
- PR #680 HEAD: `20f86af5de031962f42da912bb29a269f34ee162`.
- PR #680 is 97 commits ahead and 196 behind MAIN; it is not the canonical merged state.
- Research MAIN registries: 146 sources and 192 claims.
- PR #680 branch registries: 210 sources, 238 claims, 6 authors, 8 works, 9 songbooks. IDs are unique and the tested cross-registry references resolve.
- PHOS-001's YouTube document, STATUS_LEDGER.md and ANCIENT_HYMNS_CATALOG.md differ between MAIN and PR #680. MAIN still says publication unknown in the ledger/catalog and its YouTube file retains the older description; PR #680 records the public video as PUBLISHED_VERIFIED and carries the W40 correction candidate. The live public page independently confirms the video exists, but its description still has the stale P.Lond. 2037B claim. PR #680 is therefore more accurate about publication state but not yet integrated; its W40 copy is not live.
- Do not report W43 counts as MAIN counts.

### PHOS-001

- PR #680 branch records video `OIe6sNb79Vc`, publication verified in the W39 evidence dated 17 December 2026.
- W39 recorded a stale/incorrect live-description claim about P.Lond. 2037B; W40 prepared a 3,805-character candidate description. The candidate states that P.Lond. 2037B (P.Lond.Lit. 244) preserves parts of two lines, not the complete six-line hymn; it distinguishes the modern British Library catalogue dating (late 7th–early 8th c.) from older VI–VII c. literature, and explicitly says manuscript date is not composition date. It also avoids attributing the hymn to Athinogenes or Sophronius. The linked British Library catalogue could not be opened independently during this audit, so these catalogue particulars remain **candidate-source claims**, not fresh external verification.
- A read-only public YouTube page readback confirms the video ID and title. The live description still contains the stale claim that the full hymn text is attested by P.Lond. 2037B (VI–VII c.); the W40 correction is **NOT live**. Research MAIN's STATUS_LEDGER.md still says UNKNOWN_NOT_VERIFIED, while PR #680's ledger says PUBLISHED_VERIFIED; the public page resolves publication itself as confirmed. The MAIN YouTube document is older than PR #680's W40 correction candidate. The live page's current description remains incorrect and should be corrected only with owner approval. The two pinned-comment drafts exist; their actual public text and pin state were not verified. Do not re-upload, edit the description, or post duplicate comments.
- The PR branch's `ANCIENT_HYMNS_CATALOG.md` still conflicts with its `STATUS_LEDGER.md` and `track-catalog-v1.json`; Research MAIN is older still. This is a documentation/integration hold.

### PHOS-008 — Veni redemptor gentium

- The hymn is strongly attributed to Ambrose in the received patristic and hymnological tradition, but the surviving evidence is transmitted rather than autograph. The Celestine quotation is mediated through Arnobius the Younger; the pseudo-Augustinian sermon is not a secure Augustine witness. Earliest surviving complete witness located: Vatican Reg. lat. 11, second half of the 8th century, eight-stanza text including `Intende, qui regis Israel`.
- Düsseldorf B-3 (c. 810–829) witnesses the seven-stanza recension beginning `Veni, redemptor gentium`.
- The seven-stanza recension is not the earliest surviving complete form; it is a received shorter recension. Fontaine 1992 reportedly defends the first stanza, but the critical edition itself was not consulted.
- The doxology `Sit, Christe, rex piissime` is treated in the dossier as a later appendage, not the eighth stanza of the earliest eight-stanza text. The specific manuscript/date locator for this particular doxology remains unverified.
- The Psalm allusion in `Procedat e thalamo suo` is Vulgate Psalm 18:6 / MT Psalm 19:5 (not 18:5–6 / 19:4–5). The `Intende` prelude draws on Vulgate Psalm 79:2–3 / MT Psalm 80:1–2.
- The Celestine quotation is transmitted through Arnobius the Younger, not a surviving verbatim transcript of the 430 Council of Rome. The pseudo-Augustinian Sermon 372 is in the `Sermones dubii` corpus; its attribution/date must not be overstated.
- A new syllabic melody is a modern composition choice, not a recovered Ambrosian melody. Surviving medieval melodic witnesses are later and include melismatic notation.
- Recommendation: use the eight-stanza witness as the provisional text-critical base if earliest attestation is the priority; use seven stanzas only if the owner chooses the received shorter recension. Do not call seven “maximally authentic.” The strict “not built on biblical models” criterion remains unresolved because the seven-stanza form retains the Psalm 19 allusion.

### PHOS-008 — post-stanza theological and textual assessment

The following assessment follows the eight-stanza text represented by the earliest complete witness. The seven-stanza recension is the same sequence without the opening `Intende` prelude. The later `Sit, Christe, rex piissime` doxology is kept outside this base text unless a specific manuscript witness is produced.

1. **`Intende, qui regis Israel`** — A prayer drawn from Vulgate Psalm 79:2–3 / MT Psalm 80:1–2. It invokes the God enthroned above the cherubim to come and save Israel. It is a psalmic prelude, not an independent Nativity narrative. Its inclusion is supported by the earliest eight-stanza manuscript; Fontaine reportedly defends its authenticity despite its omission from many later witnesses and its metrical irregularities. Fontaine 1992 itself remains unread.
2. **`Veni, redemptor gentium`** — Addresses Christ as Redeemer of the nations and asks that the Virgin's childbirth be revealed to the world. The stanza directly centers the Nativity and the virginal birth; `talis decet partus Deum` expresses fittingness, not a claim that Mary is divine.
3. **`Non ex virili semine`** — Contrasts human male seed with `mystico spiramine`, then confesses that the Word of God became flesh. This is a poetic confession of virginal conception and Incarnation; the phrase alludes to the Spirit but should not be expanded into a more precise technical formula than the Latin states.
4. **`Alvus tumescit Virginis`** — The Virgin's womb grows while the `claustrum pudoris` remains. This expresses virginal integrity in childbirth. It should not be made to prove, by itself, a full later doctrine of perpetual virginity beyond the event described.
5. **`Procedat e thalamo suo`** — Christ comes forth from the bridal chamber, and is called `geminae gigas substantiae`. The bridal-chamber/sun imagery is Vulgate Psalm 18:6 / MT Psalm 19:5. The phrase expresses Christ's twofold divine-human reality; do not import the full technical vocabulary of Chalcedon into a fourth-century hymn without qualification.
6. **`Egressus eius a Patre`** — Describes the Son's going forth from the Father, return to the Father, descent to the underworld, and return to God's seat. This compresses the Son's descent and exaltation into a liturgical confession; it is not merely a description of the Nativity.
7. **`Aequalis aeterno Patri`** — Confesses equality with the eternal Father and the assumption of flesh, through which Christ strengthens the weakness of human nature. This is a strong Nicene-Christological statement; `carnis tropaeo` is poetic language and should not be flattened into a later technical formula.
8. **`Praesepe iam fulget tuum`** — The manger shines and the night breathes a new light. This is the clearest Nativity image in the closing stanza and gives the hymn its Christmas setting; the continuing light is expressed as a confession to be sustained in faith.

**Doxology distinction:** `Sit, Christe, rex piissime` is not present in the earliest eight-stanza text listed above. The project dossier treats it as a later appended doxology, but the precise manuscript and date for this particular addition have not yet been cited. Do not insert it into the base text as if it were Ambrose's eighth stanza.

### PHOS-008 — witness provenance and melody caveats

- The Celestine quotation is not a surviving verbatim transcript of the 430 Council of Rome. A University of Cologne philology guide cites it as a statement of Pope Caelestinus preserved in Arnobius the Younger, `Conflictus` 2.13 (ed. Daur 1992, p. 112). It is therefore an early transmitted attribution, not an independently surviving council record. [Weckwerth, *Leitfaden Proseminar Latein*, footnote 65](https://ifa.phil-fak.uni-koeln.de/sites/IfA/Studium/Download/Reader_Weckwerth_gendersensibel__27_4_2021.pdf#page=100).
- The Christmas sermon numbered 372 is transmitted in the pseudo-Augustinian `Sermones dubii` corpus. Its text quotes the sixth stanza and attributes it to Ambrose, but the sermon should not be presented as a secure work of Augustine or as a securely dated eyewitness.
- The dossier's statement that the original fourth-century melody was “probably syllabic” is not established by the surviving evidence. The iambic dimeter and eight-syllable line do not prove one note per syllable. Pohlmann's discussion supports the later loss of ancient notation, oral transmission, and melismatic medieval witnesses; it does not reconstruct Ambrose's original melody. A syllabic setting is a modern compositional decision, not a historical recovery.
- The earliest identified melody witness for this hymn is Einsiedeln Codex 121, c. 1120; this is many centuries later than Ambrose. A medieval melody may be used only when labeled as a later witness; a newly composed melody must be labeled contemporary.
- The Celestine witness gives strong evidence of communal singing on the Nativity of Christ. Later liturgical placement spans Advent/Nativity use; the hymn should be described as an Advent/Nativity hymn, not as exclusively a Christmas-day composition.

**PHOS-008 decision:** retain research status. If the project proceeds, use the eight-stanza earliest attested text as the provisional text-critical base, with the opening `Intende` explicitly identified as the manuscript-attested psalmic prelude; offer the seven-stanza recension only as a received shorter form. The strict “not built on biblical models” criterion is not unconditionally passed by either form.

## Continuation 2026-12-24 — separate primary-source review of the remaining 47

The prior 106-row classification included 59 Luke 3 textual-sequence edges and the 47 non-Luke edges below. This continuation re-opened and individually checked the 47 non-Luke records against the primary biblical text. It does not treat a shared citation on person cards as evidence: each row below identifies the verse(s) that actually state the relation or the exact inference being made.

| Result | Count |
|---|---:|
| VERIFIED | 43 |
| PARTIALLY_VERIFIED | 2 |
| DISPUTED | 1 |
| UNVERIFIED | 1 |
| **Total** | **47** |

### Relation-by-relation matrix

| # | Parent | Child | Relation | Primary text locator | Result | Individual finding |
|---:|---|---|---|---|---|---|
| 1 | Aaron | Eleazar | parent | [Exodus 6:23](https://mechon-mamre.org/p/pt/pt0206.htm); [Numbers 26:60](https://mechon-mamre.org/p/pt/pt0426.htm) | VERIFIED | Both passages explicitly list Eleazar among Aaron's sons. |
| 2 | Adam | Abel | parent | [Genesis 4:1–2](https://mechon-mamre.org/p/pt/pt0104.htm) | PARTIALLY_VERIFIED | The narrative names Adam and Eve as Cain's parents, then says Eve bore Abel as Cain's brother; Adam's paternity of Abel is strongly implied by the same parental context, but v.2 does not name him. |
| 3 | Adam | Cain | parent | [Genesis 4:1](https://mechon-mamre.org/p/pt/pt0104.htm) | VERIFIED | The verse explicitly says Adam knew Eve, she conceived and bore Cain. |
| 4 | Amram | Aaron | parent | [Exodus 6:20](https://mechon-mamre.org/p/pt/pt0206.htm); [Numbers 26:59](https://mechon-mamre.org/p/pt/pt0426.htm) | VERIFIED | Both passages name Aaron as a child born to Amram and Jochebed. |
| 5 | Amram | Miriam | parent | [Numbers 26:59](https://mechon-mamre.org/p/pt/pt0426.htm) | VERIFIED | The verse names Miriam as sister of Aaron and Moses, all born to Amram. |
| 6 | Amram | Moses | parent | [Exodus 6:20](https://mechon-mamre.org/p/pt/pt0206.htm); [Numbers 26:59](https://mechon-mamre.org/p/pt/pt0426.htm) | VERIFIED | Both passages name Moses as a child born to Amram and Jochebed. |
| 7 | Arpachshad | Shelah | parent | [Genesis 10:24](https://mechon-mamre.org/p/pt/pt0110.htm); 11:12 (Masoretic Text) | VERIFIED | Explicit in the MT genealogy. The Greek/Lukan tradition inserts Cainan between Arpachshad and Shelah; this edge must be tagged as MT-specific rather than treated as universal across textual traditions. |
| 8 | Bethuel | Laban | parent | [Genesis 24:24, 29](https://mechon-mamre.org/p/pt/pt0124.htm); 29:5 | PARTIALLY_VERIFIED | Genesis 24 makes Laban Rebekah's brother and Rebekah Bethuel's daughter; Genesis 29:5 calls Laban son of Nahor (his grandfather). Bethuel→Laban is a strong family inference, not an explicit father-child sentence. |
| 9 | Bethuel | Rebekah | parent | [Genesis 22:23](https://mechon-mamre.org/p/pt/pt0122.htm); 24:15, 24 | VERIFIED | Genesis 22:23 explicitly says Bethuel begot Rebekah; Genesis 24 independently identifies her as Bethuel's daughter. |
| 10 | Cush | Nimrod | parent | [Genesis 10:8](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | The Hebrew text explicitly says Cush begot Nimrod. |
| 11 | Eleazar | Phinehas | parent | [Exodus 6:25](https://mechon-mamre.org/p/pt/pt0206.htm); [Numbers 25:7](https://mechon-mamre.org/p/pt/pt0425.htm); [1 Chronicles 6:4](https://mechon-mamre.org/p/pt/pt1306.htm) | VERIFIED | Exodus 6:25 explicitly names Phinehas as Eleazar's son; the other passages corroborate the identification. |
| 12 | Ham | Canaan | parent | [Genesis 9:18](https://mechon-mamre.org/p/pt/pt0109.htm); 10:6 | VERIFIED | Genesis 9:18 calls Canaan Ham's son; Genesis 10:6 repeats the son-list. |
| 13 | Ham | Cush | parent | [Genesis 10:6](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Ham list. |
| 14 | Ham | Egypt (Mizraim) | parent | [Genesis 10:6](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Ham list; the Hebrew personal name is Mizraim, conventionally rendered Egypt. |
| 15 | Ham | Put | parent | [Genesis 10:6](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Ham list. |
| 16 | Isaac | Esau | parent | [Genesis 25:19–26](https://mechon-mamre.org/p/pt/pt0125.htm) | VERIFIED | The narrative identifies Rebekah as Isaac's wife, says she conceived, names Esau and Jacob as twins, and states Isaac was sixty when she bore them. |
| 17 | Israel | Asher | parent | [Genesis 35:10, 23–26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Genesis 35:10 identifies Jacob as Israel; vv.23–26 list Asher among Jacob's sons. |
| 18 | Israel | Benjamin | parent | [Genesis 35:10, 18, 23–26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Genesis 35:18 names Benjamin's father in the birth narrative; vv.24,26 include Benjamin among Jacob's sons; v.10 establishes Jacob=Israel. |
| 19 | Israel | Dan | parent | [Genesis 35:10, 25–26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Dan is listed among the sons of Jacob; v.10 identifies Jacob as Israel. |
| 20 | Israel | Gad | parent | [Genesis 35:10, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Gad is listed among the sons of Jacob; v.10 identifies Jacob as Israel. |
| 21 | Israel | Issachar | parent | [Genesis 35:10, 23, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Issachar is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 22 | Israel | Joseph | parent | [Genesis 35:10, 24, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Joseph is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 23 | Israel | Levi | parent | [Genesis 35:10, 23, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Levi is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 24 | Israel | Naphtali | parent | [Genesis 35:10, 25–26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Naphtali is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 25 | Israel | Reuben | parent | [Genesis 35:10, 23, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Reuben is listed as Jacob's first-born; v.10 identifies Jacob as Israel. |
| 26 | Israel | Simeon | parent | [Genesis 35:10, 23, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Simeon is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 27 | Israel | Zebulun | parent | [Genesis 35:10, 23, 26](https://mechon-mamre.org/p/pt/pt0135.htm) | VERIFIED | Zebulun is listed among Jacob's sons; v.10 identifies Jacob as Israel. |
| 28 | Japheth | Gomer | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 29 | Japheth | Javan | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 30 | Japheth | Madai | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 31 | Japheth | Magog | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 32 | Japheth | Meshech | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 33 | Japheth | Tiras | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 34 | Japheth | Tubal | parent | [Genesis 10:2](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Japheth list. |
| 35 | Kohath | Amram | parent | [Exodus 6:18](https://mechon-mamre.org/p/pt/pt0206.htm); [Numbers 26:58](https://mechon-mamre.org/p/pt/pt0426.htm) | VERIFIED | Exodus 6:18 lists Amram among Kohath's sons; Numbers 26:58 explicitly says Kohath begot Amram. |
| 36 | Laban | Leah | parent | [Genesis 29:16, 23](https://mechon-mamre.org/p/pt/pt0129.htm) | VERIFIED | Genesis 29:16 explicitly says Laban had two daughters, Leah and Rachel; v.23 narrates Leah being given to Jacob. |
| 37 | Laban | Rachel | parent | [Genesis 29:6, 16](https://mechon-mamre.org/p/pt/pt0129.htm) | VERIFIED | Genesis 29:6 identifies Rachel as Laban's daughter; v.16 names Rachel among Laban's two daughters. |
| 38 | Levi | Kohath | parent | [Genesis 46:11](https://mechon-mamre.org/p/pt/pt0104.htm); [Exodus 6:16](https://mechon-mamre.org/p/pt/pt0206.htm) | VERIFIED | Both genealogical lists explicitly name Kohath among Levi's sons. |
| 39 | Nahor | Bethuel | parent | [Genesis 22:20–23](https://mechon-mamre.org/p/pt/pt0122.htm) | VERIFIED | The passage says Milcah bore children to Nahor and lists Bethuel among them. |
| 40 | Noah | Ham | parent | Genesis 5:32; 9:18; 10:1 | VERIFIED | Noah's sons are named in the genealogical notices; Genesis 9:18 explicitly calls Ham a son of Noah. |
| 41 | Noah | Japheth | parent | Genesis 5:32; 10:1 | VERIFIED | The genealogical notices explicitly list Japheth among Noah's sons. |
| 42 | Shem | Aram | parent | [Genesis 10:22](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Shem list. |
| 43 | Shem | Asshur | parent | [Genesis 10:22](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Shem list. |
| 44 | Shem | Elam | parent | [Genesis 10:22](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Shem list. |
| 45 | Shem | Lud | parent | [Genesis 10:22](https://mechon-mamre.org/p/pt/pt0110.htm) | VERIFIED | Explicit in the sons-of-Shem list. |
| 46 | Terah | Sarah | parent | [Genesis 20:12](https://mechon-mamre.org/p/pt/pt0120.htm); 11:27–31; Rashi/Ibn Ezra on Genesis 20:12 | DISPUTED | Genesis 20:12 can be read as a literal paternal half-sister claim. Rashi identifies Sarah with Haran's daughter/Abraham's niece and treats grandchildren as children; Ibn Ezra rejects a literal sister genealogy and reads Abraham's words as an excuse. Genesis 11 does not explicitly identify Sarai as Haran's daughter. Keep disputed. |
| 47 | Rahab | Salmon | spouse | [Matthew 1:5](https://www.biblegateway.com/passage/?search=Matthew%201%3A5); [Ruth 4:20–21](https://www.biblegateway.com/passage/?search=Ruth%204%3A20-21) | UNVERIFIED | Matthew 1:5 says Salmon fathered Boaz by Rahab; Ruth gives the Salmon→Boaz genealogy. Neither passage explicitly says Rahab and Salmon married. This evidence supports parentage, not a spouse edge. |

### Specific interpretive findings

**Adam → Abel.** Genesis 4:1 explicitly says Adam knew Eve and she bore Cain. Verse 2 says Eve again bore Abel, Cain's brother, but does not repeat Adam's name. The narrative context makes Adam's paternity strongly inferable; the edge is therefore PARTIALLY_VERIFIED under the strict “explicit parent stated” standard, not rejected.

**Bethuel → Laban.** Genesis 24:24 identifies Rebekah as Bethuel's daughter; 24:29 identifies Laban as her brother. Genesis 29:5 calls Laban “son of Nahor,” which is genealogically broader than an explicit immediate father statement in this context. No verse directly says Bethuel fathered Laban. PARTIALLY_VERIFIED remains appropriate.

**Terah → Sarah — DISPUTED (do not promote).** Three distinct readings must remain visible:
1. **Literal paternal half-sister:** Genesis 20:12, read straightforwardly, says Sarah is Abraham's sister, daughter of his father but not his mother. This is defended by several traditional Christian commentators, including Keil/Delitzsch-type literal readings, Gill, and Haydock.
2. **Niece / granddaughter of Terah:** Rashi identifies Sarah with Haran's daughter (via the Iscah tradition) and explains “daughter of my father” as granddaughter; grandchildren can be called children. Matthew Poole and other interpreters also allow this reading.
3. **Rhetorical/defensive claim rather than literal kinship:** Ibn Ezra rejects the literal sister identification and argues that Genesis 11 would have identified Sarai as Terah's daughter if that were her actual relationship; he reads Abraham's words as an expedient excuse. Ramban debates the moral defence without independently proving the family edge.

Genesis 11:27–31 names Terah's sons, identifies Milcah as Haran's daughter, mentions Iscah, and calls Sarai Terah's daughter-in-law; it does not explicitly say Sarai was Haran's daughter or Terah's daughter. The “Sarah = Iscah” identification is an interpretive/traditional identification, not an explicit statement in Genesis 11. Jonathan A. Silk's 2008 study surveys the Jubilees, Philo, Didymus, Jerome, Rashi, Ibn Ezra and Ramban readings and documents that the dispute is longstanding, not merely a modern conjecture. Therefore the project must retain DISPUTED until its editorial policy explicitly chooses a reading; do not silently make Terah→Sarah a verified biological edge.

Primary/early witnesses and modern synthesis:
- [Genesis 20:12 (Hebrew/English)](https://mechon-mamre.org/p/pt/pt0120.htm)
- [Jubilees 12:9 (Sefaria bilingual text)](https://www.sefaria.org/Book_of_Jubilees.12.1?lang=bi&with=Navigation)
- [Jonathan A. Silk, “Incestuous Ancestries” (2008), pp. 268–273](https://openphilology.eu/publications-jonathan-silk/articles_2008b_ancestries.pdf#page=16) — surveys the literal reading, Jubilees, Philo, Jerome, Rashi, Ibn Ezra and Ramban.

**Rahab ↔ Salmon — UNVERIFIED as spouse.** Matthew 1:5 states that Salmon fathered Boaz by Rahab. Ruth 4:20–21 gives the Salmon→Boaz line. Neither says that Rahab and Salmon were married. A parentage edge and a spouse edge are not interchangeable.

### Primary-source access notes

The Hebrew–English Mechon-Mamre chapters linked in the matrix were opened and the relevant verse lines read. For the difficult Terah/Sarah question, the primary text was compared with Rashi, Ibn Ezra, Ramban, Matthew Poole, John Gill and Haydock; these are competing interpretations, not a consensus. The classification deliberately preserves the disagreement.

## Luke 3 — resolution of the four name-sensitive relation edges

The four graph edges under review are:
1. Semein → Josech (Luke 3:26);
2. Josech → Joda (Luke 3:26);
3. Er → Joshua / Iesou (Luke 3:29);
4. Joshua / Iesou → Eliezer (Luke 3:29).

The following are manuscript-transcription and apparatus readings, not personal inspection of the original codex folios. The apparatus page reports:
- **Luke 3:26:** Codex Sinaiticus (א) and Vaticanus (B) read Σεμεειν, Ιωσηχ, Ιωδα; Alexandrinus (A) reads Σεμεει, Ιωσηφ, Ιουδα. The latter two names correspond to the common variants “Joseph” and “Judah.” Codex Bezae (D) has a substantially different sequence at this point; Codex Washingtonianus (W) omits the verse.
- **Luke 3:29:** Sinaiticus reads Ιησου, Ελιαζερ, Ιωριμ, Μαθθααθ, Λευει; Vaticanus reads Ιησου, Ελιεζερ, Ιωρειμ, Μαθθατ, Λευει; Alexandrinus reads Ιωση, Ελιεζερ, Ιωρειμ, Ματταθ, Λευει. Thus the disputed personal-name form is Ιησου (often rendered Joshua/Iesou) versus Ιωση (Jose); the other differences in Eliezer, Jorim and Matthat are spelling/transcription variants, not evidence for additional persons. Bezae again preserves a different list; W omits the verse.

**Conclusion for the graph:** preserve the four adjacent edges as textual sequence edges in the chosen critical-text line; do not merge “Josech” with an unrelated Joseph or “Joda” with a separately identified Judah merely because the spellings resemble familiar biblical names. Store the manuscript alternatives as name-variant metadata. The two Luke 3:29 edges remain valid under the adopted Ιησου reading, but the English label “Joshua” must be documented as a transliteration/interpretation of the Greek name, not a proven identification with the Old Testament Joshua. The adjacent Jorim spelling and the Eliezer/Matthat spellings should also be preserved as variants, even though they are not the four edge identities in this review.

Text/transcription and apparatus:
- [Luke 3:26 manuscript transcriptions and apparatus](https://greeknewtestament.net/lk3-26)
- [Luke 3:29 manuscript transcriptions and apparatus](https://greeknewtestament.net/lk3-29)

The apparatus website is a secondary collation of manuscript readings. It is not a replacement for direct facsimile inspection or the NA28/UBS5 critical apparatus. The current graph's four relations are not to be promoted beyond “textual-sequence verified” until the project records its adopted critical edition and transliteration policy.

## PHOS-008 continuation — Fontaine bibliography and manuscript access

### Critical edition located

**Ambroise de Milan, Hymnes.** Texte établi, traduit et annoté sous la direction de Jacques Fontaine; introduction by Jacques Fontaine and Marie-Hélène Jullien; contributors include J.-L. Charlet, S. Déléani, Y.-M. Duval and others. Paris: Les Éditions du Cerf, 1992. 695 pp. ISBN 2-204-04330-3 (also 978-2-204-04330-4). The BnF catalogue record confirms the bibliographic identity and editorial roles. This is a collective critical edition directed by Fontaine, not a single-author book by Fontaine alone.

The page references used by the Hymnology Archive are:
- p. 266 — opening stanza and its authenticity;
- pp. 267–268 — structure and composition;
- pp. 273–275 — Latin hymn text.

The Archive explicitly attributes these page references to Fontaine. A separate Lutheran hymnological summary cites Fontaine pp. 263–301 and gives the hymn text as pp. 272–275, one page earlier than the Archive's p. 273 start. Preserve this page-range discrepancy until the volume itself is checked. The full 1992 book itself was not obtained or read in this session; these are verified bibliographic/page pointers, not an independent collation of Fontaine's text or apparatus. The publisher's official catalogue lists the book at 704 pages and marks it out of stock; the 1993 Persée review and a Namur seminary library catalogue record 695 pages, so the pagination total differs between records. The Namur catalogue lists a physical reading-room copy as available. Thus the critical edition is bibliographically and physically locatable, but not freely accessible online in the sources opened here. No final reading of the critical apparatus is claimed.

Bibliographic and page-reference records:
- [Official Éditions du Cerf catalogue — 704 pp., ISBN 9782204043304, out of stock](https://www.editionsducerf.fr/librairie/hymnes/)
- [Namur seminary library catalogue — physical copy marked available in reading room](https://biblio.seminairedenamur.be/opac_css/index.php?id=16291&lvl=notice_display)
- [Persée 1993 review — bibliographic record and 695-page count](https://www.persee.fr/doc/bec_0373-6237_1993_num_151_1_450689_t1_0198_0000_003)
- [BnF/CCFr catalogue record](https://ccfr.bnf.fr/portailccfr/ark:/16871/001793028)
- [Hymnology Archive, footnotes 1, 4, 6, 8](https://www.hymnologyarchive.com/veni-redemptor-gentium)
- [BnF catalogue search record](https://catalogue.bnf.fr/affiner.do?afficheRegroup=false&critereRecherche=&index=TOUS3&listeAffinages=FacDis_130&motRecherche=&nbResultParPage=100&numNotice=11888642&triResultParPage=4&trouveDansFiltre=NoticePUB&typeNotice=p)

### Manuscript catalogue vs direct folio reading

**Vatican, Biblioteca Apostolica Vaticana, Reg. lat. 11**
- The official IIIF manifest is accessible: https://digi.vatlib.it/iiif/MSS_Reg.lat.11/manifest.json
- The manifest gives the shelfmark and date field 'sec. VIII med.' (mid-eighth century), and resolves folio 233r to canvas 'p0475' and 233v to 'p0476'.
- The official viewer route for 233r is https://digi.vatlib.it/view/MSS_Reg.lat.11/0475.
- The Hymnology Archive identifies fol. 233r as containing the eight-stanza form beginning 'Intende, qui regis Israel', and calls it the earliest surviving complete witness.
- **Discrepancy:** the Archive describes the manuscript as second half of the eighth century, while the official IIIF manifest's date string is 'sec. VIII med.' (mid-eighth century). Retain the catalogue's literal date and note the discrepancy; do not silently harmonize the dating.
- The manifest and viewer route were inspected, but the actual folio image could not be retrieved/read in this session. Thus the eight-stanza content remains a secondary description of the catalogued folio, not a direct transcription by this audit.

**Düsseldorf, Universitäts- und Landesbibliothek, MS B-3**
- The official ULB says its medieval manuscript collection is fully digitized apart from five conservation exceptions and identifies B3 as a manuscript containing hymns; it dates the codex palaeographically to shortly after 800.
- The BStK catalogue entry for Ms. B 3 describes a parchment codex of 306 leaves, 23.5 × 17.5 cm, 18–19 lines, early ninth-century script.
- A separate manuscript study dates Düsseldorf B.3 to c. 820–830, Northern Francia, 306 folios.
- The Hymnology Archive identifies fol. 269r as the seven-stanza recension beginning 'Veni redemptor gentium'.
- The official pageview route https://digital.ub.uni-duesseldorf.de/ms/content/pageview/4506601 timed out during this pass. The folio 269r content was not directly read. Keep the seven-stanza identification attributed to the secondary description until the facsimile is actually inspected.

Catalogue and manuscript access:
- [Official ULB Düsseldorf manuscript collection](https://www.ulb.hhu.de/sammlungen/historische-sammlungen-und-bibliotheken/handschriften)
- [BStK catalogue, Düsseldorf Ms. B 3](https://glossen.germ-ling.uni-bamberg.de/manuscripts/13377.html)
- [Manuscript study giving c. 820–830 and fol. 269r context](https://www.mirabileweb.it/api/galluzzo/spoglio/6185/00006185_13032024013838.pdf/view)
- [Hymnology Archive manuscript discussion](https://www.hymnologyarchive.com/veni-redemptor-gentium)

### Stanza-counting trap — the manuscript seven-stanza text is not the modern breviary seven-stanza text

Three distinct forms must not be collapsed:

1. **Eight-stanza Vatican witness:** the Hymnology Archive describes Reg. lat. 11, fol. 233r as containing the opening Psalm prelude `Intende, qui regis Israel` followed by all seven stanzas of `Veni, redemptor gentium`. This is the earliest complete witness located in the current research.
2. **Seven-stanza Düsseldorf B-3 recension:** the secondary catalogue description identifies fol. 269r as beginning `Veni, redemptor gentium` and containing seven stanzas — the seven hymn stanzas without the `Intende` prelude. It is not the same text as the current Roman Breviary.
3. **Modern Liturgia Horarum form:** the online 24 December Office text has six body stanzas (Veni; Non ex; Alvus; Procedat; Aequalis; Praesepe) and a seventh doxology `Sit, Christe, rex piissime`. It omits the `Intende` prelude and also omits the `Egressus eius a Patre` stanza. Therefore “seven stanzas” in the modern Breviary is not evidence that the Düsseldorf manuscript's seven-stanza recension has the same contents.

A pre-1992 *Dictionary of Hymnology* entry states that `Intende` is not found in manuscripts earlier than the fourteenth century. That statement is superseded by the later identification of Vatican Reg. lat. 11, fol. 233r, if the manuscript description and dating are correct. It should be cited as an older state of scholarship, not repeated as current fact.

A Lutheran hymnological summary of Fontaine distinguishes eight transmitted stanzas from the seven Ambrosian hymn stanzas and says LSB uses stanzas 2–8. This supports treating `Intende` as a prefatory Psalm quotation rather than automatically as one of Ambrose's seven hymn stanzas; however, Fontaine p. 266 must be read before attributing that position to Fontaine himself.

Primary/secondary comparison links:
- [Analecta Hymnica transcription showing all eight stanzas](https://catholiclibrary.org/library/view?chunk.id=00000013&docId=%2FMedieval-OR%2FAureliusAmbrosiusEpiscopusMediolanensisLHymnographiLatiniSeriesAlteraAnalectaHymnica.00000152.la.html)
- [Older 1892 Dictionary of Hymnology statement about Intende](https://wesleyscholar.com/wp-content/uploads/2020/12/Julian-Dictionary-of-Hymnology-Pt-4-1892.pdf#page=234)
- [Modern Liturgia Horarum text for 24 December](https://www.brewiarz.pl/latin/2412/officium_lectionis.php3)
- [Lutheran Service Book hymnological summary citing Fontaine pp. 263–301 and distinguishing 7 authorial stanzas / 8 transmitted stanzas](https://s3.amazonaws.com/cph-org-assets/media/pdf/031183.pdf#page=9)

### Seven vs eight stanzas — current evidence boundary

The current evidence supports two transmitted recensions:
- the earlier catalogue-described Vatican witness has the opening 'Intende' and eight stanzas;
- the Düsseldorf B-3 witness is described as a shorter seven-stanza form beginning 'Veni'.

The critical edition's cited pages and the secondary manuscript discussion support retaining both forms in the dossier. But because neither original folio was directly transcribed here and Fontaine's apparatus was not read, do not declare the eight-stanza form definitively authorial or the seven-stanza form definitively secondary. The final choice remains OPEN. The exact date and origin of the appended 'Sit, Christe, rex piissime' doxology also remain unverified until a specific witness and folio are cited.

## Audit limitations and controls

- The 106 relation classifications are an independent evidence review only. No `persons.json`, `relations.json`, `textual-assertions.json`, GB MAIN, Research MAIN, Reader, Atlas, YouTube, or production state was changed.
- No workflow_dispatch was used. A targeted audit-only GitHub Actions workflow was triggered by pushing a temporary test branch; it checked out exact product source HEAD efd98e64d36c6214913de711099218a7c4844002. Normal PR validation/preflight checks were also run.
- No SUNO credits were used.
- No video was re-uploaded and no YouTube description was edited.
- The current live YouTube description was re-read and is stale as described in PHOS-001. Atlas's SVG spatial L0/L1/L2 sub-contract passed in Chromium and WebKit; overall acceptance remains OPEN because the separate ReactFlow Noah anchor is suppressed, browser Back from L2 skips L1, Avraam geometry has known failures, and the negative-witness fixture is stale.
- Remote Desktop Commander was not used for further local Windows runs after its monthly usage indicator reached 98%. Browser work continued through isolated GitHub Actions runners.

## Canonical next steps

1. Owner decides whether the four unmatched assertions should become explicit legal-parent / variant-specific relations or remain intentionally excluded.
2. Keep the two PARTIALLY_VERIFIED, one DISPUTED, and one UNVERIFIED relation visibly qualified; do not promote them to VERIFIED.
3. Decide whether to retain both MT and LXX genealogy branches, including Cainan → Shelah.
4. Fix the SVG Atlas L2 history contract: opening a person/detail panel must add a history entry; system Back must return L2→L1 and Forward must restore L2, preserving focus and camera. Current Chromium behavior skips L1.
5. Fix the legacy ReactFlow L0 semantic projection so Adam's collision box cannot suppress designated anchor Noah; reposition or preserve cosmic anchors rather than silently dropping one.
6. Repair the touch-target negative-witness fixture to target the current relation control instead of the absent `.genealogy-app .genealogy-person-relation` selector.
7. Resolve Avraam baseline offscreen controls and label overlaps; rerun the WebKit L2 browser-history probe after the fix.
8. Obtain owner approval before publishing the W40 PHOS-001 description correction; do not re-upload the video.
9. Consult Fontaine 1992 directly and inspect the cited Vatican and Düsseldorf folios before final PHOS-008 text selection.

**Audit conclusion:** the 59 Luke 3 sequence edges were previously reviewed through the textual crosswalk; the remaining 47 non-Luke edges have now been individually checked against primary biblical passages. All 106 pending records are classified (102 VERIFIED, 2 PARTIALLY_VERIFIED, 1 DISPUTED, 1 UNVERIFIED). Product-level genealogy certification remains OPEN for the qualified records and four unmatched textual assertions.

### Atlas artifact readback — subsequent checkpoint

Atlas exact HEAD `efd98e64d36c6214913de711099218a7c4844002` was checked in isolated Chromium and WebKit. SVG spatial sub-contract: PASS in both engines; clean Chromium-only result JSON: `conclusion=success`, 154 expected persons, artifact 17711412379. The combined Chromium/WebKit workflow `51445996462` exits failure only in the unrelated legacy negative-witness phase: `legal-relation-touch-target` injects 20px CSS into `.genealogy-app .genealogy-person-relation`, a selector absent from current HEAD, so the mutation is a no-op and the 44px guard does not fire. This is stale test code, not a legal-parent validation defect. A separate Chromium history probe `51450009391` confirms L2 system Back jumps to L0 and Forward returns to L1; L2 is missing from browser history. The independent ReactFlow L0 contract still fails because Adam suppresses Noah. Avraam baseline run 51440526412 captured 8/8 viewports with four geometry failures. Overall Atlas acceptance remains OPEN; no local Windows browser run was performed.
