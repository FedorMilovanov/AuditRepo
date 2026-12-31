# 09 — VK Video ecosystem catalog: long-form dormant, Clips active, playlists stale

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (VK ecosystem, VK FIRST priority)
- **Category:** OPPORTUNITY (editorial / media operations) — not a defect
- **Source SHA:** VCM `main@8b6f94b1`; live `vkvideo.ru/@milovi_cake` (community 68859909)
- **Confidence:** high (directly cataloged from public VK Video pages)

## Summary

The VK Video surface for Milovi Cake (community 68859909) shows a clear split: **long-form Videos are dormant** (newest upload 2 years ago, all short clips), while **Clips are active but low-engagement**. Playlists haven't been updated in 2–3 years. This is the visual-content side of the same structural gap found in §02: no VCM VK lane means no managed video pipeline for VK.

---

## 9.1 Long-form Videos: dormant, 11 videos, newest 2 years ago

| # | Title | Duration | Views | Age |
|---|---|---|---|---|
| 1 | Торты и Десерты на Заказ от Milovi Cake в Санкт-Петербурге | 1:50 | 656 | 2 yrs |
| 2 | 3D Торт в Форме Капибары от Milovi Cake | 0:34 | 287 | 2 yrs |
| 3 | Капкейки от Milovi Cake на Заказ в Санкт-Петербурге | 0:42 | 43 | 2 yrs |
| 4 | Нежный Меренговый Рулет с Малиновой Сердцевинкой | 0:37 | 259 | 2 yrs |
| 5 | Меренговый Рулет от Milovi Cake | 0:26 | 13 | 2 yrs |
| 6 | Позолоченный Торт от Milovi Cake | 0:26 | 27 | 2 yrs |
| 7 | Торт с Золотым Покрытием на День Рождения от Milovi Cake | 0:29 | 8 | 2 yrs |
| 8 | На Мастер-Классе по Тортам от Юлии Припутневой — День 1 | 2:59 | 58 | 3 yrs |
| 9 | Бенто-Торт с Ленточкой Для Мамы от Milovi Cake | 0:09 | 225 | 3 yrs |
| 10 | Торты от Milovi Cake на заказ в Санкт-Петербурге | 0:31 | 577 | 3 yrs |
| 11 | Торты в Санкт-Петербурге от Milovi Cake | 0:28/0:29 | 437 / 30 | 3 yrs |
| 12 | Трайфлы (торты-стаканчики) от Milovi Cake в Санкт-Петербурге | 0:07 | 645 | 3 yrs |

**Observations:**
- Newest upload: ~2 years ago (the 1:50 general promo). The 3-year-old cluster (masterclass, bento, Sept 1 cakes, trifles) is older still.
- **No video exceeds 3 minutes.** The "long-form" section contains only short clips (0:07–2:59). There is no true long-form content (masterclass 2:59 is the longest).
- View counts are modest (8–656). The best-performing is the general 1:50 promo (656).
- **Playlists: 2** — "Videos on the wall" (2 videos, updated 3 years ago) and "Milovi Cake" (10 videos, updated 2 years ago). Neither has been touched in 2–3 years.

**Verification.** `fetch_page https://vkvideo.ru/@milovi_cake` (chunks 0–3) and `https://vkvideo.ru/@milovi_cake/playlists` (chunk 0). All video IDs are `video-68859909_456239xxx`.

---

## 9.2 Clips: active format, low engagement

The Clips tab shows 15+ short vertical videos with IDs `clip-68859909_456239xxx` (same ID range as long-form, indicating recent upload activity). Overlay view counts visible on thumbnails range from **6 to 179** — very low engagement compared to the wall posts (which reach hundreds-thousands of views via the VK feed).

**Observation.** Clips are the *active* format on VK for Milovi (the wall posts 563–580 use clips), but each clip gets minimal views. This suggests clips are posted but not discovery-optimized (no titles/descriptions visible in the public catalog, no playlists organizing them).

---

## 9.3 Cross-reference with site assortment

| VK video product | On site? | Site status |
|---|---|---|
| Трайфлы (торты-стаканчики) | ❌ No | `grep -ri "трайфл"` over site = 0 matches |
| 3D Торт в Форме Капибары | ⚠️ Partial | 3D exists on site (5 000 ₽/кг), capybara theme not on site |
| Меренговый Рулет с Малиновой Сердцевинкой | ⚠️ Partial | Рулет exists (2 500 ₽), raspberry filling variant not specified |
| Бенто-Торт с Ленточкой | ✅ Yes | Бento exists (1 600 ₽) |
| Капкейки | ✅ Yes | 350 ₽/шт |

**"Трайфлы" is the clearest mismatch:** a VK video with 645 views advertises a product the site doesn't mention at all. This is the same assortment-drift finding as §01 §1.4, now confirmed from the video side.

---

## 9.4 Root cause (same as §02)

There is no VCM VK lane, no VK community key for community 68859909, and the shared VK token is quarantined (#662). Video content for VK is produced manually and opportunistically:
- Long-form: last upload ~2 years ago — the owner stopped uploading.
- Clips: posted to the wall manually (posts 563–580), but not cataloged, playlisted, or discovery-optimized.
- Playlists: stale (2–3 years).

The result: VK video potential exists (the owner produces clips) but isn't systematized — no pipeline, no catalog, no cross-posting from YouTube (which is itself dormant since Nov 2025, §04).

---

## Proposed direction

1. **Provision a Milovi VK community key** (resolves #662 for Milovi) — prerequisite for any VCM VK lane.
2. **Decide the VK video strategy:** revive long-form, or formally treat Clips as the VK video format and retire the dormant Videos section.
3. **Cross-post candidates from existing catalog:** the 11 long-form videos (all cake content, rights presumably clear since they're Milovi's own) could be reorganized into playlists and re-surfaced. The "Трайфлы" video (645 views) highlights an assortment gap to resolve (add trifles to site, or remove video).
4. **Do not cross-post non-cake content:** the masterclass from Julia Priputneva (video #8) is third-party content — rights check needed before any redistribution.

## What this is NOT

- Not a claim that all 11 videos must be republished. Editorial suitability and rights are owner decisions.
- Not a Rutube proposal. Rutube identity was not established from canonical documents.
- Not a proposal to build a new VK video uploader. Any lane belongs in VCM (existing single-writer, protected-state patterns).

## Relation to existing findings

Complements §02 (VCM VK gap), §01 §1.4 (assortment mismatches), §04 (YouTube dormancy). The VK video catalog is the concrete content that a VCM VK lane would manage — this card provides the inventory for that decision.
