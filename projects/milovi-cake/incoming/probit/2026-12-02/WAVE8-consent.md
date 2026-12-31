# PROBIT — Milovi Cake, wave 8: the consent gate is genuinely good; its own date is not

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `consent-census.json`,
`11-consent-panel-390.png`. Runtime probe on the gzip mirror.

### Anchor and evidence

- **Title:** The privacy policy states its last update as 26 October 2026, but the page was added on 2026-12-02 — the same commit that introduced the LCP payload the policy describes
- Source commit: `025b9b24`; `privacy/index.html`, `js/consent-analytics.js`
- Evidence: `consent-census.json`; `git log --diff-filter=A -- privacy/index.html` → `c02678a`, 2026-12-02
- Actual: `Последнее обновление: **26 октября 2026 года**` on a file whose first commit is 2026-12-02; the same commit adds `web_vital_lcp`
- Expected: a document that states a publication date states the date it was actually changed
- Root cause: date literal never reconciled with the file's own history; no gate compares the two
- Source file: `privacy/index.html`
- Limitations of this method: the file's **addition** date is exact; the **intended** publication date is unknown, so this is "inconsistent", not "false" — the page may have existed elsewhere first

## 1. First, the thing that is right — and it is unusual

Before criticising the date I tried to break the consent gate itself, because a decorative banner is the
common failure:

| route | choice | analytics requests before | after |
|---|---|---:|---:|
| `/` | «Разрешить аналитику» | 0 | 2 |
| `/gallery/` | «Разрешить аналитику» | 0 | 2 |
| `/` | «Без аналитики» | 0 | 0 |
| `/bento-torty/` | «Разрешить аналитику» | 0 | emits `web_vital_lcp` |

Nothing loads before a decision, nothing loads after a refusal, on any probed route. The implementation
is careful in ways the policy promises and most sites do not deliver:

- the LCP observer exists **only** for `/` and `/bento-torty/` (`startLcpTracking` route guard) —
  exactly the two pages the policy names;
- the payload is `lcp_ms, lcp_page, lcp_element(hero|other), lcp_consent, lcp_release,
  lcp_viewport, lcp_ttfb_ms, lcp_navigation, lcp_resource_end_ms` — and the image URL is looked up
  locally with `getEntriesByName` and **never** put in the payload;
- it refuses prerendered navigations (`nav.activationStart`), stops at the first trusted
  click/keydown or on `visibility-state: hidden`, and needs `gtag` to actually exist.

So the wave-4 statement stands and is now measured rather than inferred: this site does not ship
claim markup it cannot support, and its consent gate is real.

## 2. The one thing that is wrong

`privacy/index.html` was added in `c02678a` — the commit of **2026-12-02** — and the same commit
introduced the `web_vital_lcp` payload the page describes. On that page:

```
Последнее обновление: 26 октября 2026 года.
```

Five weeks older than the document, printed three screens below a consent panel whose button label
itself cites «политике конфиденциальности». This is the type of defect that only appears when the
document and its own metadata are read together — and it is the one date on the site that carries
legal weight.

## 3. Fix

Either state the real date, or state no date and let the release identity carry it (the site already
publishes `release.json` and a `milovi-release-sha` meta tag). A three-line check in `scripts/audit.py`
— "if the page prints `Последнее обновление: <date>`, the file's last content commit must not be later
than that date" — turns it into a standing invariant rather than a one-time correction.

## 4. Boundaries

- I am **not** claiming the policy's content is wrong; every substantive statement I could test
  (§1) held.
- I am **not** re-raising CALIPER's `MC-01` (consent stored as explicit `denied` before a choice).
  Separately: the probes above show **0** analytics requests before a decision, which is consistent
  with their finding being about the *stored state and the dialog wording*, not about traffic. Both
  can be true at once; I did not test their claim and do not contradict it.
