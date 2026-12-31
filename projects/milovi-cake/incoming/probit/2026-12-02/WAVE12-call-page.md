# PROBIT — Milovi Cake, wave 12: `/call/` is a redirect target that was built as a page

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `call-page-census.json`, `12-call-page-390.png`.

### Anchor and evidence

- **Title:** The only call-only page is `noindex,nofollow`, fenced from the site, and carries a full acquisition description but six visible words
- Source commit: `025b9b24`, `call/index.html`
- Evidence: `call-page-census.json`; probe at 390 × 844 and 1440 × 900
- Actual: `robots: noindex, nofollow`; **0** inbound links from all 30 pages; body text is
  `MILOVI CAKE / Milovi Cake / +7 911 903‑88‑86 / ← На главную`; the `<meta description>` promises
  «авторских тортов, бенто, меренговых рулетов с доставкой»; the page has **0** `wa.me` and **0**
  `t.me` links against 7 and 9 on the homepage; no structured data; 892 px of page in an 844 px viewport
- Expected: either a landing that can rank or be opened from an ad/QR (then not `noindex`), or a 302
- Root cause: the URL exists as a destination for something outside the site (ad, QR code, business
  profile), so nobody gave it navigation, and nobody removed it either
- Source file: `call/index.html`
- Limitations of this method: I cannot see the external channel that points at this URL, so I cannot
  say it is *unused* — only that nothing inside the site reaches it

## 1. What the page is, precisely

| property | value |
|---|---|
| title / description | «Позвонить — Milovi Cake» + a full commercial description |
| robots | `noindex, nofollow` |
| inbound links, 30 pages | **0** (the only string `/call/` outside `/call/` is inside `/call/` itself) |
| visible words in `<body>` | **6** |
| phone tap target | `337 × 70` at both widths — generous |
| WhatsApp / Telegram links | **0 / 0** (homepage: 7 / 9) |
| structured data | none |
| page height vs viewport @390 | 892 vs 844 — scrolls 48 px to reveal nothing |

## 2. Why this is a decision, not a defect

Every individual fact is defensible on its own: a phone-only page may legitimately be `noindex`; a QR
or an ad landing may legitimately have no internal links; one big tap target is the right design for a
«call now» intent. Together they describe a page whose **only possible audience is an external one**,
while its head is written as if for search: a keyword-rich description, an OG card, and a Twitter card
for a page that no crawler is allowed to index and no visitor can reach by browsing.

So the honest output is not "fix this defect". It is: **decide what this URL is for.**

1. **If it is an ad/QR landing** — drop `noindex` for the canonical URL (or keep `nofollow` only), add
   `LocalBusiness`/`ContactPoint` markup and the hours, and put the three chat buttons on it. It then
   earns its description instead of contradicting it.
2. **If it is obsolete** — replace the file with a 302 to `/` and delete it from the sitemap logic.
   A `noindex` page that is also unreachable is the slowest possible way to say "gone".

Either way the current state costs nothing and earns nothing, and it is the only place on the site
where the head promises a catalogue the body does not contain.

## 3. Boundaries

- Wave 3 recorded the same 0-inbound-links fact as a sitemap observation; this file adds the **head vs
  body contradiction**, the missing chat links, and the page-height detail — the reason the URL
  deserves a decision rather than a repeated note.
- I am **not** claiming the page is dead: an external referrer I cannot see may be using it today. The
  measurement is about what the site itself can observe.
- No structured-data claim beyond "absent"; wave 1's schema census covered the 27 pages that have it.
