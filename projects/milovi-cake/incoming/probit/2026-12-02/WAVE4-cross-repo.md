# PROBIT wave 4 — cross-repo consistency: claims vs artefacts, and the VCM operational index

Anchors: `Milovi_Cake@025b9b24` (live), `Milovi_School@9a0b52e6` (live),
`video-channel-manager@8b6f94b` (live `main`, 2026-12-02).

## 1. The three places a buyer reads a rating

| Location | Text | Machine-readable? |
|---|---|---|
| homepage hero (visual) | `4.8` (Яндекс) and `4.7` (Google) | no |
| 14 suburb pages + `/meringue-roll/` | `Яндекс Карты ★ 4.8`, `Google Maps ★ 4.7` | no |
| `/otzyvy/` | external links to both profiles, no numeric claim | no |

12 pages therefore carry a claims-only rating. Across **all 30 pages** there is **no**
`aggregateRating` and no `Review` markup at all, and `/otzyvy/` states plainly that it collected
"часть отзывов… с Яндекс Карт, Google Maps и переписок" and that full reviews live in the external
profiles. That combination is the honest one: ratings appear where a human can see the source,
and nothing machine-readable is asserted about them. Recorded here as a **verified negative** —
the obvious "add aggregateRating" recommendation would convert an honest surface into an
unsupported claim.

The second-highest frequency number on the site is `5` on every suburb page
(`…★ 4.8 Google Maps ★ 4.7 **5** Сертификатов об обучении…`). `/certificates/` lists **five**
documented courses (Октябрь 2022 «Торт на миллион 3.0»; Май 2024 «Шоколадная флористика»,
Ирина Мошкина; Май 2024 «Детские торты», Praline; Декабрь 2023 «Акварельная роспись по мастике»,
Praline; Октябрь 2022 «Торт от А до Я», Praline) and says explicitly that master-classes without
documents are not listed. Claim and artefact agree.

## 2. Clean single-source price table

Six products are defined once in `js/main.js` and printed identically on every page that sells
them — no page was found where the same product carries two different prices:

| id | product | source of truth | pages where it appears |
|---|---|---|---|
| 1 | Бисквитный торт | `от 2 800 ₽/кг`, min 2 кг | `/`, `/zakazat-tort-spb/`, `/tort-na-den-rozhdeniya/`, `/o-konditere/`, `/dostavka-i-oplata/`, `/prigorody/*` |
| 2 | Бенто торт | `1 600 ₽/шт` (~350 г) | 8 pages |
| 2m | Макси-бенто | `3 000 ₽/шт` (~1 100 г) | `/`, `/tort-na-den-rozhdeniya/`, `/zakazat-tort-spb/`, `/bento-torty/` |
| 3 | 3D Торт | `5 000 ₽/кг`, min 3 кг | 8 pages |
| 4 | Меренговый рулет | `2 500 ₽/шт` (1 100 г) | 10 pages |
| 5–6 | Павлова / капкейки | `350 ₽/шт` | 8 pages |

Non-product prices are delivery tariffs (`600–1 500 ₽` by suburb) and the wedding per-kg band
(`от 3 000 ₽/кг`). I checked for the classic drift (a price printed as `2 800`, `2800`, `2,800`)
and found **none**: every occurrence is the same spaced format.

## 3. FAQ structured data is not a façade

**101** `Question` nodes across 26 pages; every single `name` **and** every `acceptedAnswer.text`
appears verbatim in the page's visible text (normalised for whitespace/quotes). 0 mismatches.
The FAQPage markup therefore describes content a visitor can actually read — the failure mode
(rich-result-only answers the page never shows) is absent.

## 4. The VCM operational index, measured

`docs/operations/current-state.md` at `8b6f94b`: **54 944 bytes, 180 lines, 6 362 words ≈ 32 min
reading**, 21 sections, 91 links. 120 non-heading lines; the longest single bullet is **2 751
characters / 297 words**; 11 lines exceed 1 000 characters; 4 bullets exceed 200 words.

Lexical signature of a document that is doing two jobs at once: `historical` 55,
`remains` 26, `never` 13, `do not` 9, `superseded` 4, `no longer` 5, `elapsed` 5, `expired` 5,
`blocked` 3, `HOLD` 3, and 21 explicit day-month mentions.

The file opens by saying it is "the concise current operational interpretation", and within its
first screen it also says "This checkpoint supersedes older … descriptions below **for navigation**,
not execution authority", and, further down, "The earlier 22 November no-receipt checkpoint is
superseded". A reader who needs the live status of one lane must hold three states in mind:
what the current checkpoint says, what it supersedes, and whether a later sentence supersedes the
supersession. That is a **document-shape** observation, not a defect claim: nothing here says the
underlying state is wrong. The owning issue is whether "current state" should be a thin,
regenerated file over an append-only history, so the two jobs stop sharing one page.

## 5. What this wave did not find

- No conflicting product price anywhere on the site.
- No rating markup that overstates the visible evidence (there is none at all).
- No certificate-count inflation (`5` claims = 5 documented courses).
- No FAQ answer that exists only in JSON-LD.
