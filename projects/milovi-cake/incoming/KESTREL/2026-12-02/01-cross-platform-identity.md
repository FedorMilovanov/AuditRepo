# 01 — Cross-platform identity and naming inconsistencies

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (ecosystem identity layer)
- **Category:** candidate BUG (current inconsistency) / OWNER DECISION (canonical handle)
- **Source SHA:** Milovi_Cake `main@c02678ae`; VCM `main@8b6f94b1`
- **Confidence:** high (directly observed, reproducible)

## Summary

The canonical website is internally consistent, but the public surfaces around it (VK community, VK Market, Telegram, YouTube descriptions, a legacy Yandex site) disagree with the website and with each other on three things a customer cares about: **where to message the bakery, what things cost, and which domain is the bakery's site.** None of these disagreements are covered by the product's own contract gates, so CI is green while the inconsistency is live.

---

## 1.1 Telegram handle duality: personal account vs channel

**Observation.** The website links two different Telegram identities:

| Surface | `t.me/milovi_cake` (personal account «Виктория Милованова») | `t.me/MiloviCake` (canonical channel, VCM `chat_id -1002215328390`) |
|---|---|---|
| All site HTML (31 pages) | **73 links** | **61 links** |
| `index.html` alone | 5 links (incl. hero messenger ring) | 3 links |
| JSON-LD `sameAs` | — (absent) | present |
| VK community description | linked ("Telegram: t.me/milovi_cake") | — |
| VCM identity registry | — | canonical |

The hero messenger ring on the live homepage points to the **personal account**, while the structured-data `sameAs` points to the **channel**. A visitor who taps the most prominent Telegram button lands on a personal profile, not the channel with the cake content.

**Verification.** `grep -rho` over all `*.html` at `c02678ae` (counts above); `fetch_page https://t.me/milovi_cake` confirms it is the personal account of «Виктория Милованова» ("Торты и десерты на заказ 🍰"); `fetch_page https://t.me/s/MiloviCake` confirms the channel. VCM `content/telegram/channels/milovi-cake.json` registers the channel.

**Product-doc acknowledgment.** None. `grep -rn` for both handles across `docs/`, `AGENTS.md`, `README.md`, `AI_DO_NOT_TOUCH_GUARDRAILS.md` returns no acknowledgment of the duality (only false-positive `milovicake.ru` substrings in a Lighthouse JSON).

**Impact.** A customer following the site's primary Telegram CTA reaches a personal profile. Depending on the owner's intent this may be deliberate (personal account converts better) or an accident. Either way it is currently **undocumented and inconsistent** with `sameAs`.

**Proposed direction.** Owner decision: declare one canonical public Telegram handle, then align (a) hero messenger ring, (b) `sameAs`, (c) VK community description, (d) VCM registry. If the personal account is the intended conversion target, `sameAs` should reflect that choice explicitly rather than listing only the channel.

**Acceptance criteria.** A single documented canonical handle; site links, `sameAs`, and VK description agree; the decision is recorded in product docs.

---

## 1.2 VK price contradictions (three different prices for the same cake)

**Observation.** The site's canonical price set (`llms.txt`, `js/main.js` catalog, live homepage) is:

- Бисквитный торт: **2 800 ₽/кг** (от 2 кг)
- Бенто: **1 600 ₽**
- Макси-бенто: **3 000 ₽**
- 3D-торт: **5 000 ₽/кг** (от 3 кг)
- Меренговый рулет: **2 500 ₽**
- Павлова / капкейки: **350 ₽/шт**

VK Market (`m.vk.com/market-68859909`, 7 products) disagrees on 5 of 7:

| VK Market product | VK price | Site price | Delta |
|---|---|---|---|
| ТОРТЫ от 2 кг | 3 000 ₽ | 2 800 ₽/кг | +200 |
| БЕНТО торт | 2 000 ₽ | 1 600 ₽ | +400 |
| МАКСИ БЕНТО Торт | 3 500 ₽ | 3 000 ₽ | +500 |
| МЕРЕНГОВЫЙ РУЛЕТ | 2 800 ₽ | 2 500 ₽ | +300 |
| Торт в размере МИНИ | 5 000 ₽ | **does not exist on site** | n/a |
| 3D Торт | 5 000 ₽ (flat) | 5 000 ₽/**кг** | unit mismatch |
| КАПКЕЙКИ | 350 ₽ | 350 ₽/шт | match |

The VK community description states a **third** figure: "Стоимость от **2700** р. за кг" — matching neither the site (2 800) nor VK Market (3 000).

**Verification.** `fetch_page` on `m.vk.com/market-68859909` and both product pages; site prices from `llms.txt` lines 22–30 and `js/main.js` lines 237–257 at `c02678ae`; live homepage catalog (fetch) matches `llms.txt`.

**Impact.** A customer who discovers the bakery via VK sees prices 200–500 ₽ higher than the website, and a "МИНИ" cake the website does not sell. This is a direct trust and conversion risk on the priority platform. The three-way disagreement (2 700 / 2 800 / 3 000 for the same kilogram) is the kind of inconsistency that makes a buyer hesitate.

**Proposed direction.** Single source of truth for prices (the site already has one in `llms.txt`/`js/main.js`); propagate to VK Market and the VK description. Decide whether "МИНИ" is a real product (then add it to the site) or a stale listing (then remove it). Note: VK Market prices are outside the product repo, so this is an owner/operations action, not a code fix.

**Acceptance criteria.** VK Market prices and the VK description match the site price set; no VK-only products without a site counterpart (or vice versa).

---

## 1.3 Stale legacy domain still live and still linked

**Observation.** `https://milovi-cake.clients.site/` — a Yandex "Сайт создан в" generated landing page for Milovi Cake — is **still live** (4.9 rating, 18 reviews, contacts, links to VK and `telegram.me/MiloviCake`). It is still linked from:

- YouTube video descriptions, including the non-cake "Rhythm of the Gorilla - 10 Hours" video (2025-04-12);
- 2024 Telegram channel posts.

**Verification.** `fetch_page https://milovi-cake.clients.site/` (live, full catalogue + reviews). YouTube feed `videos.xml?channel_id=UCMDnxfGZiBqcDzgUV1zjFpw` shows the gorilla video description linking the legacy domain. Telegram public history shows 2024 posts linking it.

**Product-doc acknowledgment.** None. `grep -rn "clients.site"` across `docs/`, `AGENTS.md`, `README.md`, guardrails returns **zero** matches.

**Impact.** A customer searching the brand can land on a stale Yandex-generated page with outdated information, and YouTube descriptions actively route viewers to it. It also splits brand signals across two domains.

**Proposed direction.** Owner decision: retire/redirect the legacy domain, or explicitly document it as a legacy property. At minimum, remove it from YouTube descriptions. (Do not add Rutube anywhere — standing prohibition.)

**Acceptance criteria.** Legacy domain retired/redirected or documented; no active outbound links from brand-controlled surfaces.

---

## 1.4 Assortment mismatches across surfaces

- **"Торт в размере МИНИ"** — sold on VK Market (5 000 ₽), absent from the site (`grep -ri "мини"` over site HTML/JS/TXT returns only unrelated matches). Either a real product missing from the site or a stale listing.
- **Трайфлы** — appear in VK Video titles ("Трайфлы (торты-стаканчики) от Milovi Cake", 645 views) but `grep -ri "трайфл"` over the entire site returns **zero** matches. A product shown in video that the site does not mention.
- **Эклеры** — the homepage video carousel includes "Эклеры с золотым декором" (`video-04-eclair.mp4`), but the site catalog has no eclairs. (Weaker signal: a video title, not a product listing.)

**Impact.** Content shows products the customer cannot order from the site. This is a missed-conversion and confusion risk, and it suggests the assortment has drifted across surfaces without a reconciliation step.

**Proposed direction.** Reconcile the assortment across site / VK Market / video titles. For each mismatch, decide: add to site, or remove from the surface.

---

## 1.5 Tracking-parameter hygiene

Telegram posts #24 (20 Mar) and #29 (7 Nov) carry `?utm_source=chatgpt.com` on outbound links to `milovicake.ru` and the Telegraph article. This indicates AI-assisted drafting is leaking into published links. Minor, but it is the kind of detail that undermines a premium brand and pollutes analytics.

**Proposed direction.** Strip third-party `utm_source` values from published links; add a pre-publish link check to the editorial process.

---

## Relation to existing findings

None of the above appears in the Milovi Cake MASTER (which contains only `MC-MOBILE-PERF-BUDGET-001`) or WORK_QUEUE. They are not website defects — the website is the consistent party — so they were invisible to the website-focused audit. They belong in the matrix as ecosystem-identity items with the **website as the canonical reference**, not as product-repo code fixes.

## What this is NOT

- Not a claim that the personal Telegram account is "wrong" — it may be the intended conversion target. The finding is the **undocumented inconsistency**, not the choice.
- Not a Rutube proposal. Rutube identity was not established and nothing here recommends adding it.
- Not invented data. Every price, count, and link above was directly observed on 2026-12-02.
