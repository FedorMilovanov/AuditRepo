# WAVE4 — The editorial gate's "trusted source" is a list it does not know how to grow

**Verdict: new defect (gate design, not rendering).** `scripts/audit_editorial_quality.py` reports
**«trusted domains used: 62»**. The corpus actually cites **88** distinct domains. **26 of them — 49
link instances across 42 articles — have never been classified at all**, and the largest of those,
**Chef Simon (20 citations)**, matches the site's *own published definition* of a professional source.

Anchor `Milovi_School@9a0b52e6`. Census `editorial-gate-census.json`.

---

## 0. What I could and could not run

This is the first School wave that ran the repo's own gates rather than reading data files:

| gate | result |
|---|---|
| `audit_source_links.py` | 0 weak citations of 900, 3 grade-disclosed; network probing skipped (no egress here) |
| `audit_article_depth.py` | 155 articles, **all `ok`**, mean 1 104 words, min 766, 0 missing metadata |
| `audit_mixed_script.py` | 0 mixed-alphabet words |
| `audit_content.py` | 155 unique deep-content entries |
| `audit_editorial_quality.py` | **0 issues**, 535 source links, min 2/article, mean 3.45, 62 trusted domains |
| `audit_seo.py` | could not run — needs `dist/` |
| `astro build` | **blocked**: `package.json` and all 5 CI workflows pin Node `>= 22.23.4`; this sandbox has 22.22.3 |

So: not a repo defect, an environment limit — and one I am recording rather than claiming as a finding.

## 1. The mechanism

`audit_editorial_quality.py` holds `TRUSTED_DOMAINS` as a literal `set` of ~80 domains. For each
article it computes:

```python
domains = {domain(url) for url in urls}
trusted = sorted(domains & TRUSTED_DOMAINS)
for trusted_domain in trusted:
    trusted_counts[trusted_domain] += 1
if not trusted:
    issue(article_id, "trusted_source", ...)
```

The per-domain counter — the thing printed as "trusted domains used" and surfaced in the JSON report as
`trustedDomainsUsed` — **only ever counts membership in that set**. A legitimate domain the set has
never heard of contributes nothing, and nothing in the gate says so.

## 2. Decisive experiment

Adding one line to the set and re-running:

| | `trustedDomainsUsed` | issues |
|---|---|---|
| before | **62** | 0 |
| after adding `"chefsimon.com"` | **63** | 0 |

(The file was restored from backup afterwards; `git status` clean.) So the headline number is a
statement about the list, not a measurement of the corpus. That is the whole finding in one number.

## 3. The case: Chef Simon, cited 20 times, unlisted

| | |
|---|---|
| citations | **20**, all distinct URLs, **none** generic index pages |
| examples | `/gourmets/chef-simon/recettes/financiers--14`, `/…/petits-palmiers`, `/…/paris-brest--4` |
| rendered | `- [Financiers — Chef Simon](…)` — properly attributed, sitting beside Meurice du Chef and FERRANDI on the same article |
| site's own rule | `/sources/` — «Профессиональные: профильные книги, учебные материалы, отраслевые издания и **публикации признанных специалистов**» |

Chef Simon is a publication by a recognized specialist. The gate's classification therefore contradicts
the site's own stated criterion, and a reader of `trusted domains used: 62` would reasonably conclude
the corpus cites 62 vetted sources — while it cites 88, a quarter of them unclassified.

## 4. Why the list is not simply wrong

A curated allowlist is the right design here: there is no domain-authority field to query, and the file
already carries **long inline justifications for five late additions** (`trin.cam.ac.uk`,
`bakers.co.uk`, `notretemps.com`, `senat.fr`, `aixcalisson.fr`) — careful editorial reasoning, not
laziness.

The defect is that this reasoning is **not a gate**. Twenty Chef Simon citations went unlisted without
any signal, and a future contributor adding a legitimate specialist source will get the same silence.

## 5. Fix

Keep the list; make the backlog visible. Emit a **non-failing report section** (or warning) for
citations whose domain is outside `TRUSTED_DOMAINS` but which the article already treats as
professional — 26 domains, 49 links, reviewed once by a human. Require a one-line rationale beside
each future whitelist addition, which is already the file's own convention. The build should not fail
on curation debt; it should refuse to let it accumulate invisibly.

## 6. Refuted / already covered — and a third re-derivation

- **The 7 recipes without `sourceUrl`** (`recipe-macarons-herme`, `recipe-croissant-poilane`,
  `recipe-eclairs-adam`, `recipe-opera-dalloyau`, `recipe-millefeuille-inverser`,
  `recipe-baba-rhum-alain-ducasse`, `recipe-tarte-citron-grolet`): I found these, then found **this
  intake's own `REPORT.md` already documents them**, notes that `articleOverrides.ts` supplies
  `sourceUrl` for all seven, and that the live pages render the source block correctly. Not re-reported.
  That is the **third** time today I re-derived my own earlier work — see the note in
  `incoming/probit`'s `WAVE18-owner-gates.md`.
- **Node 22.23.4 pin** — all five CI workflows pin exactly that; my sandbox is older. Environment, not
  a defect.
- **`audit_seo.py` needs `dist/`** — consequence of the above, not a finding.

## 7. Boundaries

- **No network.** `chefsimon.com` returned `000` from this sandbox, so I verified no cited page still
  resolves. This finding is about *classification*, not link rot.
- I did not build the site, so nothing here reflects rendered output on this anchor.
- Deciding which of the 26 unlisted domains are legitimate is editorial judgement. I argue the
  mechanism degrades the gate's signal; I do not prescribe a specific final list.
- The experiment modified `scripts/audit_editorial_quality.py` in a throwaway clone, then restored it.
  No product file was left modified.
