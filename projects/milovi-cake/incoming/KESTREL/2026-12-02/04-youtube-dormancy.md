# 04 — YouTube dormancy, content-scope contamination, and Dzen

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (media operations)
- **Category:** OPPORTUNITY (editorial) — not a defect
- **Source SHA:** VCM `main@8b6f94b1` (indexes dated 2026-11-05)
- **Confidence:** high for dormancy and contamination (directly observed); medium for catalogue counts (public feed only)

## 4.1 YouTube: dormant for ~1 year

**Observation.** The YouTube channel `@milovi_cake` (ID `UCMDnxfGZiBqcDzgUV1zjFpw`) has not uploaded in over a year.

- Newest upload: **29 Nov 2025** (`q4ZYIBOG8Ow`).
- The 15 most recent uploads (public RSS feed) span 2025 and earlier.

**Verification.** `fetch_page https://www.youtube.com/feeds/videos.xml?channel_id=UCMDnxfGZiBqcDzgUV1zjFpw` (15 entries).

**Impact.** YouTube is a dead surface for the brand. The site links to it (`sameAs`, 2 links in `index.html`), and the channel is the source for the VCM Shorts index (135 Shorts) — but nothing new has been added in a year. The VCM indexes exist; the content pipeline does not.

## 4.2 YouTube: content-scope contamination

**Observation.** The channel hosts non-cake content under the cake brand:

- **"Rhythm of the Gorilla - 10 Hours"** (2025-04-12, `iBdHanQ0ILI`) — a 10-hour gorilla dance video. Its description lists WhatsApp, VK, and the **legacy `milovi-cake.clients.site`** domain.

**Verification.** YouTube RSS feed (title, date, description).

**Impact.** A 10-hour non-cake video on the brand channel dilutes the brand, and its description actively routes viewers to the stale legacy domain (see 01 §1.3). This is the same scope-contamination pattern seen on Dzen (§4.4). The channel appears to have been used as a personal video host at some point.

**Note.** Per the mission, family/personal/irrelevant videos are **not** treated as mandatory for transfer, and no deletion is proposed. The finding is the brand/scope inconsistency, not a content judgment.

## 4.3 VCM YouTube indexes: catalogued but not authorized

**Observation.** VCM holds two YouTube indexes (2026-11-05):

| Index | Count | State |
|---|---|---|
| Long-form public index | 13 videos | `confirmed_missing_from_vk: 0`; rights and cake-only review **not done**; `execution_authorized: false` |
| Shorts public index | 135 Shorts | 12 protected #323 sources; `execution_authorized: false` |

Title triage marks only `k5SHDoBbYy8` and `K2bq-GN8onk` as cake-promo candidates, `_sk207NSuPw` as a third-party-masterclass rights hold, and 10 as non-cake. Notes record a blocked VK scan (`groups.getById` flood circuit) and a Milovi YouTube OAuth refresh returning HTTP 400.

**Verification.** `docs/audits/2026-11-05-milovi-cake-longform-public-index.json`, `2026-11-05-milovi-cake-shorts-public-index.json` at `8b6f94b1`.

**Impact.** The catalogue reconciliation work is done (135 Shorts + 13 long-form indexed), but **no execution is authorized** and the rights/cake-only review is incomplete. The indexes are a foundation waiting for decisions, not a pipeline. The OAuth HTTP 400 and the VK flood-circuit block are recorded access limitations, not bypassed.

**Important caveat.** These counts are from public indexes. Absence from a public listing does not prove absence on the platform, and the indexes are dated 2026-11-05. They are treated as a baseline, not a live count.

## 4.4 Dzen: scope contamination and dormancy

**Observation.** `dzen.ru/milovicake.ru` (15 subscribers):

- Cake content: shorts (cakes, bento) and articles (filling breakdowns, bento guides).
- **Personal/travel content under the brand:** "Занимательное Метро Москвы" (Moscow Metro), "Заехали повидать Москва Сити" (Moscow-City), "Давно Такой Осени не Было" (St. Petersburg 2024), "Встречаем Осень 2024 - Каменный Остров".
- Latest article: ~8 months ago. Latest shorts: recent-ish but sparse.
- A "Бенто Торты" collection (8 materials, 2 years old).

**Verification.** `fetch_page https://dzen.ru/milovicake.ru` (3 chunks).

**Impact.** Same pattern as YouTube: personal content dilutes the brand channel. With 15 subscribers and an 8-month article gap, Dzen is a dormant surface with scope noise. It is not a priority platform, but the contamination is the same root cause as YouTube — the brand channels have been used as personal hosts.

## Root cause (shared)

Across YouTube and Dzen, the brand's video channels were used at times as personal video hosts. There is no editorial gate separating "cake content" from "personal content" on these surfaces, and no VCM lane covering them (VCM's Milovi coverage is Telegram-only). The contamination is a symptom of the same structural gap as §02: **no managed lane = no editorial control.**

## Proposed direction

1. **Decide the YouTube question**: revive the channel with cake content (the 135 Shorts are a ready catalogue), or explicitly retire it and remove it from `sameAs`. The current state — linked but dormant — is the worst option.
2. **Complete the rights/cake-only review** for the VCM indexes before any cross-posting. Do not treat the 10 non-cake long-form videos as transfer candidates.
3. **Clean up descriptions**: remove the legacy `clients.site` link from the gorilla video description (and any others).
4. **Dzen**: either manage it as a cake channel or leave it dormant; do not mix personal content into the brand channel going forward.

## What this is NOT

- Not a claim that personal videos must be deleted or transferred. The mission explicitly forbids that assumption.
- Not a Rutube proposal. Rutube identity was not established from canonical documents, and nothing here recommends adding it.
- Not a claim about the full YouTube catalogue. Only the 15 most recent (RSS) and the VCM indexes were observed.

## Relation to existing findings

VCM issue #323 (closed) completed 12 native VK Clip uploads from allowlisted sources. That migration is done. The remaining YouTube catalogue (123 Shorts + 13 long-form, minus holds) has no authorized execution path. The OAuth HTTP 400 is a recorded access limitation for the owner to resolve, not something this audit bypasses.
