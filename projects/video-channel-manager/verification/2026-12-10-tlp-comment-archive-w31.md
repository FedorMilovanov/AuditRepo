# W31 — TLP comment archive: provenance closure and content screen

**Date:** 2026-12-10  
**Project:** `FedorMilovanov/video-channel-manager`  
**Status (W39 update):** `archive provenance closed; authorized correction verified; reply-update engineering certified; raw evidence retained locally; bounded live delta reviewed`  
**Signal class:** historical / factual verification, with a subsequently fixed reply-update verification defect (see W33–W37 below).

## 1. Archive baseline

The local VCM evidence snapshot `data/reports/tlp-viewer-provenance-20261209T041508Z.json` contains 342 historical records:

| Provenance class in snapshot | Count |
|---|---:|
| exact guarded plan + receipt | 235 |
| unattributed | 100 |
| receipt ID only / changed text | 5 |
| owner-confirmed personal | 2 |
| **Total** | **342** |

The 235 exact-guarded records have frozen plans and receipts. W31 re-read and validated every local pair: **235/235 verified, zero missing or mismatched**. The check matched the receipt status, exact reply ID, parent/video/channel, plan digest, operation text, and text SHA-256. Local evidence: `data/reports/tlp-viewer-exact-guarded-plan-receipt-audit-w31-20261210.json`. The remaining 107 were not assumed to be owner-authored merely because they appeared in the archive; they were separately reconciled against the live YouTube API.

## 2. W30 — engineering and uncertain operation closed

- PR [#1219](https://github.com/FedorMilovanov/video-channel-manager/pull/1219) merged as [`b95262e`](https://github.com/FedorMilovanov/video-channel-manager/commit/b95262e1098544f5315ecd69c89d19c3df9de3f6).
- The six post-merge workflows checked for that merge were successful.
- The uncertain 2026-12-02 reply operation was retired using the merged `retire-comment-reply --record` mechanism.
- Recorded state: `retired_no_replay`; `provider_outcome=unknown`; `provider_writes=0`; `retirement_recorded=true`; two complete unchanged inventories without a matching owner reply; no success receipt.
- Original intent and plan remained unchanged; plan digest: `sha256:dbe268e7f1535f3880bdad408e1cff3cf8adee229e854192c59be3c2f6b8efd2`.
- This is a safe retirement, not a claim that the reply was never published. The provider outcome remains explicitly unknown.

## 3. W31 — exact API reconciliation of all 107 residual records

The exact local rows were matched through the VCM YouTube Data API client, account alias `legendary-poet`, channel owner ID `UC-78ys2S3cQ3lpqgXfo-SvQ`. For each distinct parent thread, the process read the parent and its bounded `comments.list(parentId=...)` reply inventory, then matched the exact archived reply ID and author channel.

| Check | Result |
|---|---:|
| Residual archive rows | **107/107** |
| Unique parent threads | 87 |
| Parent/video/channel readback | **107/107** |
| Exact reply IDs found | **107/107** |
| Reply author is channel owner | **107/107** |
| Archived text exactly matches current live text | 104/107 |
| Archived text changed since snapshot | 3/107 |
| Missing IDs / non-owner authors | **0** |

The 107 rows comprise 100 previously unattributed, five receipt-ID/text-mismatch, and two owner-confirmed personal records. The API readback confirms the channel author identity for all 107, not which individual wrote the text. The two personal records were also found by exact ID and owner author ID.

Local row-level evidence is retained in `data/reports/tlp-viewer-residual-reply-id-audit-w31-20261210.json`. It includes the source snapshot hash, parent IDs, reply IDs, author IDs, publication timestamps, and text hashes. The 88 short residual replies were all exact-text matches; the three text changes are in the 19 long residual replies.

### Three historical text changes

1. **Mayakovsky title correction** — reply ID `UgwGVpzSNruMtZl4AYd4AaABAg.AS269AofiYpAS2AvZZtSQZ`, video [`ivADfDPt7Ww`](https://www.youtube.com/watch?v=ivADfDPt7Ww), 2026-01-16 13:20:05 UTC. The current live reply gives the academic title “Лиличка! (Вместо письма)”. The current wording is correct.  
   Sources: [Fundamental Electronic Library — collected works, vol. 1, p. 107](https://feb-web.ru/feb/mayakovsky/texts/ms0/ms1/ms1-107-.htm?cmd=p), [Culture.ru](https://www.culture.ru/poems/21310/lilichka).

2. **“Курьи ножки” explanation** — reply ID `Ugx-cXynIgwNpBcIQj14AaABAg.AQxThUu2DPIAQxdrd1LR2s`, video [`RdLTSe_n71s`](https://www.youtube.com/watch?v=RdLTSe_n71s), 2025-12-20 13:14:51 UTC. The archived wording presented the “курные / smoke-treated supports” explanation too confidently. The current live reply acknowledges several explanations and explicitly says the burnt-support theory is not a proven etymology. That correction is appropriate.

   The etymology remains unsettled. Fasmer records `курья` as a river bay / swampy arm / old river channel, cites the 1891 proposal that the phrase was originally “избушка на курьях”, and asks “Верно ли?” [Fasmer, “курья”](https://lexicography.online/etymology/vasmer/%D0%BA/%D0%BA%D1%83%D1%80%D1%8C%D1%8F). A 1999 *Финно-угроведение* article discusses both a smoke/steam semantic root and a competing connection with `курья` as a bay or backwater; it does not settle the phrase’s origin [article, pp. 181–183](https://marnii.ru/upload/medialibrary/37b/rlj7iy4r3uyowtvymbb09w07sg3edlph.pdf#page=184). Charring the lower ends of wooden posts is a historically documented anti-rot technique [1890 “Наука и жизнь”](https://m.nkj.ru/archive/articles/38711/?ELEMENT_ID=38711), [Institute of Heritage — traditional Russian carpentry technologies](https://heritage-institute.ru/wp-content/uploads/2016/12/Tradicionnye_plotnickie_technologii.pdf#page=40). That technique does not prove the fairy-tale phrase’s etymology or a specific ancient funerary structure.

3. **Scripture-preservation statement** — reply ID `Ugzc1thP8gC1XmJ7r3t4AaABAg.AQI_HKjgZz9Ae2QCgRPeqh`, video [`7IP9_wxDTAc`](https://www.youtube.com/watch?v=7IP9_wxDTAc), 2026-12-05 18:21:45 UTC. The current live wording acknowledges manuscript variants and distinguishes the original text’s inspiration from later copying. This is a theological/confessional statement, not an empirically verifiable claim. It is **not** the separate first reply in the same thread about Hebrews 9:27; W29’s Hebrews source check applies to that different reply.

## 4. Content screening of the remaining short records

### 4.1 The 88 short residual records

All 88 were exact-ID matched, owner-authored, parent-verified, and text-identical to the historical snapshot. Two discrete factual claims were found and checked:

- **Lermontov, “Нет, я не Байрон, я другой” — 1832.** The reply’s date is supported, with a scholarly qualification: the academic note dates the poem *presumably* to 1832, no later than early July. The reply’s year is acceptable, but the dating is not an exact day-level fact. [RVB — Lermontov collected works, commentary](https://rvb.ru/19vek/lermontov/ss4/vol1/notes/281.html).
- **“Спокойная ночь” — Viktor Tsoi / Kino.** The reply correctly identifies the original song. The rights-holder YouTube release is listed as “Спокойная ночь · Кино”; MusicBrainz credits Viktor Tsoi for the song’s words and music. [YouTube Music / rights-holder release](https://www.youtube.com/watch?v=DiDUIfMk7go).

The other short residual replies are personal acknowledgements, requests, links, subjective literary/music opinions, or creative-process explanations; no additional discrete historical claim was identified.

### 4.2 The 71 short exact-guarded records without a research-record ID

These 71 rows were screened separately; 37 keyword/year candidates were examined, and the remaining 34 were greetings, thanks, personal acknowledgements, links, or subjective/creative-process statements rather than factual claims.

Discrete factual or textual items among the candidates:

- **Balakirev and Rimsky-Korsakov on Lermontov’s “Когда волнуется желтеющая нива” — confirmed.** Both composers wrote romances on the poem. Rimsky-Korsakov’s setting is No. 1 of Op. 40, so the “opens the cycle” wording is correct. [National Library of Russia — Lermontov in music](https://expositions.nlr.ru/ex_manus/Lermontov/music.php), [Russian National Electronic Library catalogue](https://rusneb.ru/catalog/000199_000009_004424465/).
- **Simonov, “Жди меня” — confirmed.** The poem was written in July–August 1941 and dedicated to Valentina Serova. [Staroe Radio — recording and poem note](https://staroeradio.ru/audio/10693).
- **Block, “Скифы” — textually confirmed.** The poem ends with the call to a “братский пир труда и мира”; the scholarly text dates it to 30 January 1918. [Academic text and date](https://ilibrary.ru/text/1233/index.html).
- **Acts 17:26–27 — reference correct.** The reply’s application is theological interpretation, not a claim of empirical proof.
- **Mayakovsky / Esenin interval — precision discrepancy.** One short owner reply says Mayakovsky outlived Esenin by “five years”. Exact dates in another owner reply in this archive give 28 December 1925 to 14 April 1930: **4 years, 3 months, 17 days**. “Five years” is an imprecise rounding and conflicts with the exact arithmetic already used elsewhere. Suggested precise wording: “чуть более четырёх лет” or “4 года и почти 4 месяца”. At the W31 snapshot no public edit had been made. The later authorized correction is verified in W33 below.

The remaining keyword candidates are literary interpretation, subjective response, or personal/production statements; they were not promoted to historical facts.

### 4.3 Existing short research records and W29’s 32 long records

The other 26 short exact-guarded rows have existing research-record IDs and remain covered by those records.

W29 screened the 32 exact-guarded historical replies of at least 160 characters that lacked a research-record ID. Four selected factual/textual claims were checked against seven source URLs; the other 28 were classified as personal, editorial, interpretive, visual, or non-factual. W31 re-read those 28 dispositions against their exact archive text and checked the previously deferred context:

- The “full version” link in the “Чёрный человек” thread resolves to a public 646-second video on the same owner channel; the linked video identity is confirmed.
- The “Что Это Такое? — Кто Здесь?” Esenin video identity is confirmed from current video metadata; the reply is a literary interpretation, not a historical assertion.
- The “Исповедь Самоубийцы” video is a separate work. The farewell poem “До свиданья, друг мой, до свиданья” is separately documented as written on 27 December 1925; the owner reply does not attribute that last poem to “Исповедь Самоубийцы”. [Esenin Museum — chronology](https://www.museum-esenin.ru/esenin/biografiya).
- Remaining visual/aesthetic and musical-preference dispositions are subjective observations, not historical facts. They are not represented as independently verified frame-by-frame or audio-forensic findings.
- The re-upload response is scoped to the specific video/request and is not blanket rights permission.

## 5. Other targeted factual checks

1. **Mayakovsky / Esenin dates — confirmed.** The exact owner reply on [video `9E6Oo36aOSI`](https://www.youtube.com/watch?v=9E6Oo36aOSI), parent `Ugzmd8Vnu_BQAbiioPB4AaABAg`, gives Mayakovsky as 19 July 1893–14 April 1930 and Esenin as 3 October 1895–28 December 1925. The dates and 4-year-3-month-17-day calculation are correct.  
   Sources: [Presidential Library — Mayakovsky](https://www.prlib.ru/history/1894330), [Esenin Museum chronology](https://www.museum-esenin.ru/esenin/biografiya), [Presidential Library — Esenin](https://www.prlib.ru/history/1303814).

2. **Suno moderation / copyright — qualified, not a blanket rule.** Suno’s official moderation guidance says copyrighted or trademarked terms may be flagged and that it follows DMCA processes. Public evidence does not establish that litigation caused a specific tightening of filters, nor that all public-domain Lermontov texts are blocked. A specific false-positive requires its own moderation/error record. Suno’s official Cover feature exists and aims to retain the melody while transforming style; exact note-for-note reproduction is not guaranteed. The reply’s absolute wording about covers is therefore too broad if read literally.  
   Sources: [Suno moderation](https://help.suno.com/en/articles/3198209), [Suno Cover feature](https://help.suno.com/en/articles/2872257), [UMG v. Suno, D. Mass. order, 18 Aug 2026](https://www.govinfo.gov/content/pkg/USCOURTS-mad-1_24-cv-11611/pdf/USCOURTS-mad-1_24-cv-11611-5.pdf).

3. **Pushkin’s “Пророк”: Isaiah and Ezekiel — broadly accurate with a precision note.** Isaiah 6 describes seraphim; Ezekiel 1 describes living creatures, identified as cherubim in Ezekiel 10:20. A precise explanation should distinguish those orders.  
   Sources: [Isaiah 6](https://www.bible-center.ru/ru/bibletext/synnew_ru/isa/6:1-7), [Ezekiel 1](https://studybible.ru/jbl/26/1/), [Ezekiel 10](https://bible-teka.com/synu/26/10/).

4. **Hebrews 9:27–28 and reincarnation — separate reply, checked.** The narrow argument is biblical/theological, not empirical proof of a private experience. [Bible-Center, Hebrews 9:27–28](https://www.bible-center.ru/ru/bibletext/synnew_ru/heb/9:27-28).

5. **Esenin’s “Берёза” first publication — confirmed as a parallel spot check, not one of the 107 residual rows.** The owner reply says the poem appeared in “Мирок” in January 1914 under “Аристон”; the museum chronology and collected-works notes support this. [Esenin Museum](https://www.museum-esenin.ru/esenin/biografiya), [Collected Works, vol. 4 — publication note](https://djvu.online/file/l3z86NhTucC0y).

## 6. Closure state

- **Provenance:** CLOSED — all 342 archive rows accounted for; 235/235 local plan/receipt pairs validated and 107/107 exact live API readbacks.
- **Residual author/ID uncertainty:** CLOSED — 107/107 exact IDs, 107/107 owner authors, 107/107 parent readbacks.
- **Text reconciliation:** CLOSED — 104 exact text matches; three documented live text changes, all with exact IDs.
- **Content screen:** CLOSED for the scoped historical archive — existing research records, W29’s 32 long-item screen, W31’s 71 short exact-guarded screen, and W31’s 107-row residual screen cover the archive. Personal, subjective, visual and creative-process items remain explicitly classified as such.
- **Authorized date-precision correction:** CLOSED in W33, see below.
- **Scope:** W31 historical evidence is immutable. No new provider writes were made during W31 itself. The later correction changed one existing reply only.
- **Remaining limitations:** The 2 December retired operation has provider outcome unknown and must never be replayed. Content screening is not exhaustive independent factual or audio/visual certification, and the archive is not a current full-channel inventory.

### W33 — one authorized public correction completed

The existing reply in [video `ZArgxRj7Vro`](https://www.youtube.com/watch?v=ZArgxRj7Vro) was corrected in place to the exact interval of 4 years, 3 months and 17 days. No replacement reply or deletion. The independent direct API read and complete owner-reply map matched the frozen after-state. The original intent was reconciled with no second mutation; CLI exit 0 and durable receipt status `verified`. The initial immediate readback conflicted; its payload was not retained, so propagation delay is a plausible explanation, not a proven incident diagnosis.

- VCM runtime: `9df7584463e27dd475697fe9df8ff12a469ede90`, 12/12 checks passed.
- Plan SHA-256: `56c3cbd29ad8af631be8c5a2e1842d24908bc30e4deae36e342e9c9a91194d36`.
- Verified after-text SHA-256: `11ea725f29a417c5205047dddbeb3a17d7078ef3c01b044088e50ac9d7d9ff35`.
- [W33 operational closure](https://github.com/FedorMilovanov/AuditRepo/pull/731#issuecomment-7580065436).

### W34–W37 — engineering follow-up completed

[VCM PR #1226](https://github.com/FedorMilovanov/video-channel-manager/pull/1226) merged as `eb0a89892226c8568afdf9a552c0d9cfe9e856b9`. The existing bounded verifier now permits only the exact frozen before/after text and full owner map while waiting for agreement, never replaying PUT. Unexpected third text, identity mismatch or changed owner map remains fail-closed. Local targeted suite 144/144 passed, pre-merge 10/10 and post-merge 12/12 passed, and the tested and merged trees matched. No provider mutation was part of the engineering tests.

## 7. Durable evidence and public-data minimization (W38)

The original 476 source evidence files and one manifest remain in the byte-identical local VCM evidence ZIP. Its SHA-256 and ZIP integrity were independently rechecked. The public tree retains this aggregate report and the [evidence index](2026-12-10-tlp-comment-archive-w31/evidence/README.md), not the raw archive or its binary-admission sidecar. Public storage of complete viewer texts and operator plans was unnecessary for this audit.

The original W31 ZIP SHA-256 is `fb2f0d17d5ce68e488af43f95f6ea114685c1af7f28d624ba526758dcf4fee65`, size 653539 bytes, 477 ZIP entries. A targeted pattern scan found no matches for email addresses, absolute Windows user paths, common OAuth/API/GitHub token formats or private-key headers. This limited scan does not establish that the bundle contains no personal or confidential material.

**Historical exposure remains:** removal from the current public tree does not remove older Git commits, forks, caches, or copies. No history rewrite is authorized or attempted. A broader purge, if required, is a separate owner-coordinated decision.

The 14 detailed research records and original retirement journal were not included in the W31 ZIP; those remain separate local VCM evidence. This report does not imply fresh verification of every item or current full-channel completeness.

## 8. W39 — bounded live delta and editorial dispositions

Read-only official API at 2026-12-10 11:17:19 UTC on certified VCM main `eb0a89892226c8568afdf9a552c0d9cfe9e856b9`. Compared the complete default visible top-level inventory with the W25 snapshot (2026-12-09 17:18 UTC), 11 pages in each case.

| Metric | Result |
|---|---:|
| Previous top-level threads | 1064 |
| Current top-level threads | 1071 |
| New / missing threads | 7 / 0 |
| Existing threads with a changed reply count | 1 |
| New or changed thread contexts fully read | 8 |
| New owner replies in these contexts | 0 |

All seven new threads were viewer-authored and had no replies: two praise/thanks, one suggestion to continue performing classic and folk works, one negative aesthetic reaction, two political comments, and one literary quotation. The changed older thread contained the original owner reply and a new positive viewer acknowledgment. No mandatory factual correction or new publication was identified; routine responses, if desired, are separate editorial work. The bounded comparison cannot detect all count-neutral reply changes in otherwise unchanged threads; it is not proof of exhaustive current reply coverage.

Three exact owner replies were independently read again:

- W33 date correction: the live digest still equals `11ea725f29a417c5205047dddbeb3a17d7078ef3c01b044088e50ac9d7d9ff35`; no drift.
- Pushkin / Isaiah and Ezekiel: the unattributed archived reply is unchanged. The actual wording refers to a seraph in Isaiah and generically to angels near God in Ezekiel; it does not explicitly identify Ezekiel's cherubim as seraphim. The distinction is a useful editorial precision note, not a proven factual defect requiring an edit. Preserve the existing reply.
- Suno / Cover: the unattributed archived reply is unchanged. It expresses a personal creative experience but also overgeneralizes feature limitations, copyright flags and the causal relation to litigation. The documented evidence does not establish those blanket claims. A narrower clarification could be useful, but the reply is personal in tone and not proven agent-authored; no public mutation is authorized by the audit alone. Leave it unchanged unless the owner explicitly requests a correction of this exact reply.

Local evidence: `tlp-viewer-w38-live-delta-20261210T111719Z.json`, SHA-256 `d692c10fb13cb4933498a241196b4a1ee91b518c051550890525349dd5385485`. No provider writes. Raw texts and viewer identities are not copied into new public evidence. Temporary isolated runtime removed; public UI rendering of W33 has not been separately established.

The scoped engineering and archived-content audit has no outstanding authorized correction or code defect. The remaining discretionary choices are the Suno clarification, routine replies to new viewers, and whether to pursue historical Git exposure removal separately.
