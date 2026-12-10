# W31 — TLP comment archive: exact provenance and content verification

**Date:** 2026-12-10  
**Project:** `FedorMilovanov/video-channel-manager`  
**Status:** `partial` — 19 long residual records reconciled; 88 shorter residual records remain  
**Signal class:** historical / factual verification; no Product defect admitted

## Scope and baseline

The local VCM evidence snapshot `data/reports/tlp-viewer-provenance-20261209T041508Z.json` contains 342 records:

| Provenance class | Count |
|---|---:|
| exact guarded plan + receipt | 235 |
| unattributed | 100 |
| receipt ID only / changed text | 5 |
| owner-confirmed personal | 2 |

W29 screened 32 exact-guarded historical replies of at least 160 characters that lacked a research-record ID. Four selected factual/textual claims were checked against seven source URLs; 28 other items were dispositioned as not independently fact-certified (editorial, personal, visual, or non-factual). No whole-archive fact certification was claimed.

The 107 records outside the exact-guarded class comprise 19 long records and 88 shorter records. “Unattributed” is a provenance status, not proof that the author was or was not the channel owner.

## W30 engineering/operation closure

- PR [#1219](https://github.com/FedorMilovanov/video-channel-manager/pull/1219) merged as [`b95262e`](https://github.com/FedorMilovanov/video-channel-manager/commit/b95262e1098544f5315ecd69c89d19c3df9de3f6).
- The six post-merge workflows checked for that merge were all successful.
- The uncertain 2026-12-02 reply operation was retired with the merged `retire-comment-reply --record` mechanism.
- Recorded state: `retired_no_replay`; `provider_outcome=unknown`; `provider_writes=0`; `retirement_recorded=true`; two complete unchanged inventories without a matching owner reply; no success receipt.
- The original intent and plan remained unchanged; the plan digest was `sha256:dbe268e7f1535f3880bdad408e1cff3cf8adee229e854192c59be3c2f6b8efd2`.
- The retirement JSON and original intent/plan remain in the local VCM `data/reports/` directory. They were not copied into this public AuditRepo record.

## W31 exact reconciliation of the 19 long residual records

The exact local rows were re-read and matched using the VCM YouTube Data API client, account alias `legendary-poet`, and the channel owner ID `UC-78ys2S3cQ3lpqgXfo-SvQ`. For each row, the script fetched the exact parent and the complete bounded `comments.list(parentId=...)` reply inventory, then matched the archive reply ID.

| Check | Result |
|---|---:|
| Long residual archive rows | 19 |
| Unique parent threads | 17 |
| Exact reply IDs found | **19/19** |
| Reply author is channel owner | **19/19** |
| Archived text exactly matches current live text | 16/19 |
| Archived text changed since snapshot | 3/19 |
| Missing IDs / non-owner authors | 0 |

The two `owner-confirmed personal` records were also found by exact reply ID and owner author ID. The local machine evidence is retained in `data/reports/tlp-viewer-reply-id-audit-w31-20261210.json`; this row-level evidence was not copied into the public repository.

### Three changed-text records

1. **Mayakovsky title correction** — reply ID `UgwGVpzSNruMtZl4AYd4AaABAg.AS269AofiYpAS2AvZZtSQZ`, video [`ivADfDPt7Ww`](https://www.youtube.com/watch?v=ivADfDPt7Ww), 2026-01-16 13:20:05 UTC. The archived wording was ambiguous. The current live reply now says that the exact title is “Лиличка! (Вместо письма)” as given in the academic collected works. This current wording is correct.  
   Sources: [Fundamental Electronic Library — 13-volume collected works, vol. 1, p. 107](https://feb-web.ru/feb/mayakovsky/texts/ms0/ms1/ms1-107-.htm?cmd=p), [Culture.ru text](https://www.culture.ru/poems/21310/lilichka).

2. **“Курьи ножки” explanation** — reply ID `Ugx-cXynIgwNpBcIQj14AaABAg.AQxThUu2DPIAQxdrd1LR2s`, video [`RdLTSe_n71s`](https://www.youtube.com/watch?v=RdLTSe_n71s), 2025-12-20 13:14:51 UTC. The archived long wording presented the “курные / smoke-treated supports” explanation and related construction details too confidently. The current live reply has been shortened and qualified: it acknowledges several explanations and explicitly says the burnt-support theory is not a proven etymology. That correction is appropriate.
   
   The linguistic evidence does not establish a single settled derivation. Fasmer records `курья` as a river bay / swampy arm / old river channel, cites the 1891 proposal that the phrase was originally “избушка на курьях”, and asks “Верно ли?” [Fasmer, “курья”](https://lexicography.online/etymology/vasmer/%D0%BA/%D0%BA%D1%83%D1%80%D1%8C%D1%8F). A 1999 article in *Финно-угроведение* discusses both the smoke/steam semantic root and a competing connection with `курья` as a bay or backwater; it does not turn the phrase’s origin into a settled fact [article, pp. 181–183](https://marnii.ru/upload/medialibrary/37b/rlj7iy4r3uyowtvymbb09w07sg3edlph.pdf#page=184). The physical technique itself is real: historical and traditional-carpentry sources document charring the lower ends of wooden posts as one method of protection from rot [1890 “Наука и жизнь”](https://m.nkj.ru/archive/articles/38711/?ELEMENT_ID=38711), [Institute of Heritage — traditional Russian carpentry technologies](https://heritage-institute.ru/wp-content/uploads/2016/12/Tradicionnye_plotnickie_technologii.pdf#page=40). But that technique does not prove that it explains the fairy-tale phrase or a specific ancient funerary structure.

3. **Scripture-preservation statement** — reply ID `Ugzc1thP8gC1XmJ7r3t4AaABAg.AQI_HKjgZz9Ae2QCgRPeqh`, video [`7IP9_wxDTAc`](https://www.youtube.com/watch?v=7IP9_wxDTAc), 2026-12-05 18:21:45 UTC. The archived wording was more absolute. The current live wording acknowledges manuscript variants and distinguishes the original text’s inspiration from later copying. This is a theological/confessional statement, not an empirically verifiable claim. **Do not conflate this reply with the separate first reply in the same thread about Hebrews 9:27**; W29’s Hebrews source check applies to that separate reply, not this archive row.

## Independent factual checks on exact or adjacent live replies

1. **Mayakovsky / Esenin dates — confirmed.**  
   Live thread: [video `9E6Oo36aOSI`](https://www.youtube.com/watch?v=9E6Oo36aOSI), parent comment `Ugzmd8Vnu_BQAbiioPB4AaABAg`. The owner reply gives Mayakovsky as 19 July 1893–14 April 1930 and Esenin as 3 October 1895–28 December 1925, with a difference of 4 years, 3 months and 17 days between their deaths. The dates and arithmetic are correct.  
   Sources: [Russian State Library for the Blind — Mayakovsky](https://rgbs.ru/tiflology/pubs/vladimir-vladimirovich-mayakovskiy/), [Presidential Library — Mayakovsky](https://www.prlib.ru/history/1894330), [Esenin Museum chronology](https://www.museum-esenin.ru/esenin/biografiya), [Presidential Library — Esenin](https://www.prlib.ru/history/1303814).

2. **Suno moderation / copyright litigation — partly supported; wording is too broad.**  
   Live thread: [video `m8sCb7VV0Y4`](https://www.youtube.com/watch?v=m8sCb7VV0Y4), parent comment `Ugxin5PrKtLIwQFLYJ14AaABAg`. Suno’s official moderation guidance says copyrighted or trademarked terms may be flagged and that it follows DMCA processes. Copyright litigation against Suno was already underway before the reply. The available public evidence does **not** establish that litigation caused a specific tightening of filters, nor that public-domain Lermontov texts are categorically blocked. A claim about a particular false-positive needs its own moderation/error record.  
   The reply’s statement that Suno cannot make a cover is also too absolute: Suno’s official Cover feature is described as transforming an existing song’s style while keeping its melody, but Suno cautions that the beta feature is imperfect. This distinguishes “a Cover feature exists” from “faithful, note-for-note reproduction is guaranteed”; the latter is not guaranteed.  
   Sources: [Suno — Does Suno moderate songs?](https://help.suno.com/en/articles/3198209), [Suno — What is a Cover?](https://help.suno.com/en/articles/2872257), [US District Court, D. Mass., order in UMG v. Suno (18 Aug 2026)](https://www.govinfo.gov/content/pkg/USCOURTS-mad-1_24-cv-11611/pdf/USCOURTS-mad-1_24-cv-11611-5.pdf).

3. **Pushkin’s “Пророк”: Isaiah and Ezekiel — broadly accurate, with a precision note.**  
   Live thread: [video `jnxnK-CYQ7Q`](https://www.youtube.com/watch?v=jnxnK-CYQ7Q), parent comment `Ugz_mFpdKvIwu7ig7dt4AaABAg`. Isaiah 6 describes the enthroned Lord and six-winged seraphim. Ezekiel 1 describes four living creatures; Ezekiel 10:20 identifies them as cherubim. The reply’s generic word “angels” is understandable, but a precise explanation should distinguish Isaiah’s seraphim from Ezekiel’s cherubim rather than imply they are the same order.  
   Sources: [Isaiah 6:1–7, Synodal text](https://www.bible-center.ru/ru/bibletext/synnew_ru/isa/6:1-7), [Ezekiel 1, Synodal text](https://studybible.ru/jbl/26/1/), [Ezekiel 10, Synodal text](https://bible-teka.com/synu/26/10/).

4. **Hebrews 9:27–28 and reincarnation — separate reply, previously checked in W29.**  
   This is a different reply in the same [`7IP9_wxDTAc`](https://www.youtube.com/watch?v=7IP9_wxDTAc) thread, dated 2026-12-04 01:40:42 UTC. The narrow claim is a biblical/theological argument from Hebrews, not empirical proof of a private experience. W29 retained the source check at [Bible-Center, Hebrews 9:27–28](https://www.bible-center.ru/ru/bibletext/synnew_ru/heb/9:27-28).

5. **Esenin’s “Берёза” first publication — confirmed as a parallel spot check, not one of the 19 residual rows.**  
   Live thread: [video `y-iTEdO52_c`](https://www.youtube.com/watch?v=y-iTEdO52_c), parent comment `UgzpVl166_peq7Bjw0F4AaABAg`. The owner reply states that “Берёза” was Esenin’s first known publication, printed in the children’s journal “Мирок” in January 1914. The chronology and pseudonym “Аристон” are supported by the Esenin Museum and scholarly collected-works notes.  
   Sources: [Esenin Museum chronology](https://www.museum-esenin.ru/esenin/biografiya), [Collected Works, vol. 4 — publication note](https://djvu.online/file/l3z86NhTucC0y).

## Other residual-row dispositions

The remaining exact-matched long replies are editorial, personal, or creative-process responses rather than discrete historical claims: pronunciation/AI limitations, comparisons between versions, channel feedback, visual-intention explanations, musical production choices, and personal encouragement. These are retained as owner-authored public replies, not promoted to historical fact certification. The two owner-confirmed personal records are included in the 19/19 exact-ID and owner-author checks.

A separate “Сергею Есенину” thread [`ZArgxRj7Vro`](https://www.youtube.com/watch?v=ZArgxRj7Vro) contains a specific owner response allowing one requested repost with attribution and a link to the original. Treat that as scoped to that request/video, not blanket reuse permission.

## Result and remaining boundary

- **Closed for the 19 long residual rows:** exact reply ID 19/19; owner author 19/19; 16 exact text matches; three documented text changes; no missing ID and no non-owner author.
- **Not closed:** 88 shorter residual records outside the exact-guarded class still need exact-ID / author reconciliation and a factual-vs-non-factual screen. A batch read-only attempt did not produce a completed result during this pass; no provider write occurred.
- **Not claimed:** whole-archive factual certification; exhaustive current comment inventory for unrelated threads; audiovisual verification of any video scene; blanket rights permission.
- **No Product code or provider writes** were made in W31. All YouTube API operations described here were read-only. The retirement record from W30 was local bookkeeping with zero provider writes.
- **No MASTER update:** this pass establishes historical content dispositions, not a current Product defect or necessary implementation.

### Next exact work

1. Complete the same official-API exact-ID reconciliation for the remaining 88 shorter residual records.
2. Independently verify only discrete factual claims among those rows; keep personal, subjective, visual and creative-process replies in their correct non-factual classes.
3. Preserve source evidence and update this verification record only when the remaining batch has a complete readback.

**W31 remains partial.** The 19 long residual records and the engineering blocker are closed; 88 shorter residual records remain.
