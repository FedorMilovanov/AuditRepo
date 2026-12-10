# W31 — TLP comment archive: independent content verification (partial)

**Date:** 2026-12-10  
**Project:** `FedorMilovanov/video-channel-manager`  
**Status:** `partial` — no terminal archive-zero claim  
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

A separate count found 19 long records outside the exact-guarded class: 15 unattributed, two receipt-ID-only/changed-text, and two owner-confirmed personal. “Unattributed” is a provenance status, not proof that the author was or was not the channel owner.

## W30 engineering/operation closure

- PR [#1219](https://github.com/FedorMilovanov/video-channel-manager/pull/1219) merged as [`b95262e`](https://github.com/FedorMilovanov/video-channel-manager/commit/b95262e1098544f5315ecd69c89d19c3df9de3f6).
- The six post-merge workflows checked for that merge were all successful.
- The uncertain 2026-12-02 reply operation was retired with the merged `retire-comment-reply --record` mechanism.
- Recorded state: `retired_no_replay`; `provider_outcome=unknown`; `provider_writes=0`; `retirement_recorded=true`; two complete unchanged inventories without a matching owner reply; no success receipt.
- The original intent and plan remained unchanged; the plan digest was `sha256:dbe268e7f1535f3880bdad408e1cff3cf8adee229e854192c59be3c2f6b8efd2`.
- The retirement JSON and original intent/plan remain in the local VCM `data/reports/` directory. They were not copied into this public AuditRepo record.

## W31 live-thread spot checks

Read-only comment retrieval used the connected OldPoet YouTube account. The tool exposes top-level comment IDs, owner flags, reply timestamps and reply text, but not the individual reply IDs. Therefore a thread-level match is not automatically an exact archive-row/reply-ID match. The local provenance rows themselves could not be re-read during this pass because Desktop Commander timed out; do not infer that all 19 residual rows are reconciled.

### Claims checked against independent sources

1. **Mayakovsky / Esenin dates — confirmed.**  
   Live thread: [“Маяковский на Маяковской”](https://www.youtube.com/watch?v=9E6Oo36aOSI), parent comment `Ugzmd8Vnu_BQAbiioPB4AaABAg`; owner reply observed at 2026-11-23 21:49:02 UTC. The reply gives Mayakovsky as 19 July 1893–14 April 1930 and Esenin as 3 October 1895–28 December 1925, with a difference of 4 years, 3 months and 17 days between their deaths. The dates and arithmetic are correct.  
   Sources: [Russian State Library for the Blind — Mayakovsky](https://rgbs.ru/tiflology/pubs/vladimir-vladimirovich-mayakovskiy/), [Presidential Library — Mayakovsky](https://www.prlib.ru/history/1894330), [Esenin Museum chronology](https://www.museum-esenin.ru/esenin/biografiya), [Presidential Library — Esenin](https://www.prlib.ru/history/1303814).

2. **Esenin’s “Берёза” first publication — confirmed.**  
   Live thread: [“Берёза — рок-версия”](https://www.youtube.com/watch?v=y-iTEdO52_c), parent comment `UgzpVl166_peq7Bjw0F4AaABAg`; owner reply observed at 2026-12-04 08:46:26 UTC. The reply states that “Берёза” was Esenin’s first known publication, printed in the children’s journal “Мирок” in January 1914. The chronology and pseudonym “Аристон” are supported by the Esenin Museum and the scholarly collected-works notes.  
   Sources: [Esenin Museum chronology](https://www.museum-esenin.ru/esenin/biografiya), [Collected Works, vol. 4 — publication note](https://djvu.online/file/l3z86NhTucC0y), [Esenin Museum — “Москва Сергея Есенина”](https://esenin-museum.ru/moskva_yesenina/).

3. **Mayakovsky’s title “Лиличка! (Вместо письма)” — confirmed.**  
   Live thread: [“Лиличка! — Маяковский”](https://www.youtube.com/watch?v=ivADfDPt7Ww), parent comment `UgwGVpzSNruMtZl4AYd4AaABAg`; owner reply observed at 2026-01-16 13:20:05 UTC. The owner’s correction preserves the title/subtitle used in the academic collected works; the viewer’s alternative spelling is not the work’s title.  
   Sources: [Fundamental Electronic Library — 13-volume collected works, vol. 1, p. 107](https://feb-web.ru/feb/mayakovsky/texts/ms0/ms1/ms1-107-.htm?cmd=p), [Culture.ru text](https://www.culture.ru/poems/21310/lilichka).

4. **Pushkin’s “Пророк”: Isaiah and Ezekiel — broadly accurate, with a precision note.**  
   Live thread: [“Пророк — А. С. Пушкин”](https://www.youtube.com/watch?v=jnxnK-CYQ7Q), parent comment `Ugz_mFpdKvIwu7ig7dt4AaABAg`; owner reply observed at 2026-01-01 15:57:20 UTC. Isaiah 6 describes the enthroned Lord and six-winged seraphim. Ezekiel 1 describes four living creatures; Ezekiel 10:20 identifies them as cherubim. The reply’s generic word “angels” is understandable, but a precise explanation should distinguish Isaiah’s seraphim from Ezekiel’s cherubim rather than imply they are the same order.  
   Sources: [Isaiah 6:1–7, Synodal text](https://www.bible-center.ru/ru/bibletext/synnew_ru/isa/6:1-7), [Ezekiel 1, Synodal text](https://studybible.ru/jbl/26/1/), [Ezekiel 10, Synodal text](https://bible-teka.com/synu/26/10/).

5. **Suno moderation / copyright litigation — partly supported; wording is too broad.**  
   Live thread: [“Молнии Индры — Dark Post-Punk Version”](https://www.youtube.com/watch?v=m8sCb7VV0Y4), parent comment `Ugxin5PrKtLIwQFLYJ14AaABAg`; owner reply observed at 2026-06-13 12:06:01 UTC. Suno’s official moderation guidance says copyrighted or trademarked terms may be flagged and that it follows DMCA processes. Copyright litigation against Suno was already underway before this reply. However, the available public evidence does **not** establish that litigation caused a specific tightening of filters, nor that public-domain Lermontov texts are categorically blocked. A claim about a particular false-positive needs its own moderation/error record.  
   The reply’s statement that Suno cannot make a cover is also too absolute: Suno’s official Cover feature is described as transforming an existing song’s style while keeping its melody, but Suno explicitly cautions that the beta feature is imperfect. This supports a distinction between “a Cover feature exists” and “a faithful, note-for-note reproduction is guaranteed”; the latter is not guaranteed.  
   Sources: [Suno — Does Suno moderate songs?](https://help.suno.com/en/articles/3198209), [Suno — What is a Cover?](https://help.suno.com/en/articles/2872257), [US District Court, D. Mass., order in UMG v. Suno (18 Aug 2026)](https://www.govinfo.gov/content/pkg/USCOURTS-mad-1_24-cv-11611/pdf/USCOURTS-mad-1_24-cv-11611-5.pdf).

6. **Hebrews 9:27–28 and the distinction from reincarnation — previously checked in W29.**  
   Live thread: [“Песнь о Вещем Олеге”](https://www.youtube.com/watch?v=7IP9_wxDTAc), parent comment `Ugzc1thP8gC1XmJ7r3t4AaABAg`; owner replies observed at 2026-12-04 01:40:42 UTC and 2026-12-05 18:21:45 UTC. The narrow claim is a biblical/theological argument from Hebrews, not empirical proof of a private experience. W29 retained the source check at [Bible-Center, Hebrews 9:27–28](https://www.bible-center.ru/ru/bibletext/synnew_ru/heb/9:27-28).

## Other spot-check observations (not promoted to fact certification)

- The “У Лукоморья” thread [`RdLTSe_n71s`](https://www.youtube.com/watch?v=RdLTSe_n71s) returned 100 threads **and a next-page token**. This is a partial page, not an exhaustive channel-thread read. Several current replies contain historical/folklore claims and require individual source checks before certification.
- The “Родина” thread [`ZjfSTrLCKK4`](https://www.youtube.com/watch?v=ZjfSTrLCKK4) includes an owner response acknowledging an unintended visual mismatch. The response is editorial context, not proof that the image is appropriate to the poem.
- The “Шабаш” thread [`BrD1lJQhghk`](https://www.youtube.com/watch?v=BrD1lJQhghk) discusses a generated visual/audio editing choice; this is creative-process commentary, not an independently verifiable historical claim.
- The “Чёрный человек” thread [`C5gFOn8SS0M`](https://www.youtube.com/watch?v=C5gFOn8SS0M) includes a response about a rhythm/pronunciation compromise; the live thread does not itself certify the audio’s exact textual/rhythmic fidelity.
- A separate “Сергею Есенину” thread [`ZArgxRj7Vro`](https://www.youtube.com/watch?v=ZArgxRj7Vro) contains a specific owner response allowing one requested repost with attribution and a link to the original. Treat that as scoped to that request/video, not blanket reuse permission.

## Result and remaining boundary

- **Confirmed/qualified:** the six claims above have bounded dispositions; the first five were independently checked in this pass, while Hebrews 9:27–28 was already checked in W29.
- **Not claimed:** complete reconciliation of the 19 long residual archive rows; complete current comment inventory for the paginated “У Лукоморья” thread; audiovisual verification of any video scene; blanket rights permission; whole-archive factual certification.
- **No Product code or provider writes** were made in W31. The only provider action in the preceding W30 work was the read-only inventory check used by the retirement mechanism; the retirement record itself was local bookkeeping with zero provider writes.
- **No MASTER update:** this pass establishes historical content dispositions, not a current Product defect or necessary implementation.

### Next exact work

1. Restore the authorized Desktop Commander/official VCM YouTube Data API path and re-read the 19 local residual rows, including their full text, parent IDs, author identity and evidence objects.
2. Match each row to the exact live reply ID and content; do not infer a match from video ID alone. VidiQ’s current response does not expose reply IDs.
3. Independently verify only discrete factual claims. Keep personal, subjective, visual and creative-process replies in their correct non-factual classes.
4. Exhaust pagination only for threads that actually intersect the residual set; do not turn a spot check into a whole-channel crawl.

**W31 remains partial.** The engineering blocker is closed; the historical archive is not yet at absolute zero.
