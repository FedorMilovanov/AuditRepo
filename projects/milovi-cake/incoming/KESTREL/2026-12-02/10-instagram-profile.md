# 10 — Instagram @milovi_cake: personal/mixed account, WhatsApp link, active Nov 2026

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (social ecosystem)
- **Category:** OPPORTUNITY (editorial) / observation — not a defect
- **Source:** live `https://www.instagram.com/milovi_cake/` (fetch_page, 2026-12-02)
- **Confidence:** high (public profile directly observed)

## Summary

Instagram @milovi_cake is the owner's personal/mixed account («Виктория Милованова», "ТОРТЫ и ДЕСЕРТЫ на заказ", confectioner with 5 years' experience, St. Petersburg). It is **active** (last post 29 Nov 2026) but **mixes cake content with personal content** (vacation posts), and its bio link goes to **WhatsApp** — not Telegram or the website. It is not connected to VCM (the intended professional account `17841407843933779` is not in the Meta app's assigned accounts list, per VCM issue #790).

## Profile data (observed 2026-12-02)

| Field | Value |
|---|---|
| Handle | @milovi_cake |
| Display name | Виктория Милованова |
| Bio | ТОРТЫ и ДЕСЕРТЫ на заказ • Кондитер с 5-летним опытом • Обучаю готовить красиво и вкусно • Санкт-Петербург |
| Followers | 1,265 |
| Following | 647 |
| Bio link | `https://www.api.whatsapp.com/send?phone=79119038886` (WhatsApp only) |
| Last post | 29 Nov 2026 («Зелёный торт с голубикой для дня рождения») |
| Post cadence | Active Nov 2026 (posts 18–29 Nov visible) |

## Recent posts (sample)

| Date | Post | Engagement |
|---|---|---|
| 2026-11-29 | Торт "Бант" (вафельная бумага) | 40 likes, 2 comments |
| 2026-11-23 | Зеленый торт с голубикой (день рождения) | 4 likes, 59 views |
| 2026-11-19 | Фруктовый торт (праздничный стол) | 5 likes, 129 views |
| 2026-11-18 | Свадебный торт-сердце с малиной | 21 likes, 297 views |
| 2026-11-11 | Медовик | 32 likes, 207 views |
| 2026-11-06 | Торт с бантом | 29 likes, 233 views |
| 2026-11-05 | «Почему я гуляю по Ялте в мокрой одежде?» (личный/отпуск) | 39 likes, 1,038 views |
| 2026-08-19 | Букет на годовщину (личный) | 18 likes |

## Observations

1. **Mixed cake + personal content.** The Nov 5 Yalta vacation post and Aug 19 anniversary post are personal/lifestyle content under the cake brand handle. Same scope-contamination pattern as YouTube and Dzen (§04). Not a defect, but it dilutes the brand position.

2. **Bio link = WhatsApp, not Telegram or site.** The only conversion link in bio goes to WhatsApp (+7 911 903 88 86). There's no link to `milovicake.ru` or to the Telegram channel. This is consistent with the site's primary CTA → personal Telegram, but it means Instagram doesn't feed the website or the channel at all.

3. **Not connected to VCM.** VCM issue #790: Meta app `989716813600695` is authenticated, but the intended professional account `17841407843933779` (`milovi_cake`) is not in its assigned Instagram accounts list. `provider_writes_authorized: false`. Instagram is outside the VCM automation scope.

4. **No website link anywhere.** The bio doesn't link `milovicake.ru`. Instagram is a dead end for website traffic — users see cakes but have no direct path to order on the site.

## Proposed direction

- **Owner decision:** clarify whether @milovi_cake is a personal account or a business brand account. If business, add `milovicake.ru` and/or the canonical Telegram handle to the bio, and separate personal content.
- **VCM consideration:** resolve the Instagram account assignment (#790) only if the owner wants Instagram in the automation scope. Currently Instagram is manual-only and outside VCM — consistent with the "no parallel machinery" principle.
- **No new links proposed.** Instagram→website or Instagram→Telegram cross-links would be an editorial decision.

## Relation to existing findings

Mirrors the YouTube/Dzen scope-contamination pattern (§04) and the Telegram duality (§01). Instagram is the third brand surface where personal content and cake content mix, and where there's no managed connection to the website.
