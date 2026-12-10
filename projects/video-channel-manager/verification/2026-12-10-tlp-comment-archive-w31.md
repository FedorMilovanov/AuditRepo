# W31 — TLP comment archive: provenance closure and content screen

**Date:** 2026-12-10  
**Project:** `FedorMilovanov/video-channel-manager`  
**Status:** `provenance closed; content screened; one precision correction awaits owner approval`  
**Signal class:** historical / factual verification; no Product defect admitted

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

The 107 rows comprise 100 previously unattributed, five receipt-ID/text-mismatch, and two owner-confirmed personal records. The API readback resolves the author ambiguity for all 107. The two personal records were also found by exact ID and owner author ID.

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
- **Mayakovsky / Esenin interval — precision discrepancy.** One short owner reply says Mayakovsky outlived Esenin by “five years”. Exact dates in another owner reply in this archive give 28 December 1925 to 14 April 1930: **4 years, 3 months, 17 days**. “Five years” is an imprecise rounding and conflicts with the exact arithmetic already used elsewhere. Suggested precise wording: “чуть более четырёх лет” or “4 года и почти 4 месяца”. No public edit was made; this one correction awaits owner approval.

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
- **Owner correction candidate:** reply ID `UgxPNsPVT-P6T8G2uex4AaABAg.AdZfSM9sD5gAdvyuQIq2fH` in video [`ZArgxRj7Vro`](https://www.youtube.com/watch?v=ZArgxRj7Vro), published 2026-12-02 20:59:46 UTC, was re-read through the YouTube API: exact parent verified, exact reply ID found, owner author, text unchanged. It says “five years”; the exact interval is 4 years, 3 months, 17 days. No public edit was made without approval.
- **No missing reply IDs, no non-owner authors, no duplicate publication, no new provider writes, and no Product code change.**
- **No MASTER update:** this is a historical archive-quality correction, not a current Product defect.

### Final remaining action

The only public-content correction candidate is reply `UgxPNsPVT-P6T8G2uex4AaABAg.AdZfSM9sD5gAdvyuQIq2fH`. If the owner approves, replace “пять лет” with: “Маяковский пережил Есенина чуть более чем на четыре года — 4 года, 3 месяца и 17 дней.” Until then, no provider write is made.

**W31 archive audit: closed with one owner-approved wording correction pending.**

## 7. Durable evidence

The complete row-level source and verification material is preserved in [`2026-12-10-tlp-comment-archive-w31/evidence/README.md`](2026-12-10-tlp-comment-archive-w31/evidence/README.md) and the immutable [`W31 evidence bundle`](2026-12-10-tlp-comment-archive-w31/evidence/w31-evidence-bundle.zip). The bundle includes the 342-row source snapshot, all 235 exact guarded plan/receipt pairs, the 107 residual API readbacks, content-screen outputs, and a per-file SHA-256 manifest. Bundle SHA-256: `fb2f0d17d5ce68e488af43f95f6ea114685c1af7f28d624ba526758dcf4fee65`. No provider writes were made.
