# Independent red-team: Pastor series discovery authority

- Existing row: `SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY`. Suggested disposition to MAX: **PARTIAL/NARROWED**, retain the system row pending projection policy and discriminating current-head cross-surface witness. Product main checked `09f060445ff38fe6b335dabe5c7398fc300cb003`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`. Product is read-only.
- Source and local synthetic experiments only. No built HTML, runtime/browser, deployed production, exhaustive CI or external feed-reader evidence. Unequal counts are not by themselves proof of broken behavior: the owner may intentionally curate a series feed or distinguish numbered core from companions.

## Current source observation

`data/series.json:91–168` has nine published numbered Pastor core parts. `src/components/pastor-series/PastorSeriesCardsSection.astro:3–10` declares I–IX core and unnumbered companion roles; source has ten published article-card links: the nine registry slugs plus `diotrefy-nashego-vremeni` as Dossier A. `PastorSeriesPageHead.astro:90–105` declares `numberOfItems: 9`, nine core `hasPart` entries and separate `subjectOf` for the dossier. XML parsing shows two `<item>`s in `feed-pastor-series.xml`, three sitemap `<url>`s (hub plus two article URLs) in `sitemap-pastor-series.xml`. This independently reproduces the old source-level projection discrepancy at the new SHA; it does **not** establish an obligation that all core entries must be in the feed or sitemap. The owner must define that policy. The source still expresses companions separately, but no companion field exists in the typed registry's allowed part keys.

## Newly implemented guard vs original closure criterion

Product commit `567864c06f56f359c0e6f1bc2df4689e5a0ee2d9` introduced `scripts/series-membership-contract.mjs` (blob `cbdb226cbcc9656f571fd2876047b752159e196b`). On exact source HEAD, `node scripts/series-membership-contract.mjs` exits 0, reports 8 series / 54 parts / 54 unique slugs. Its own `node scripts/series-membership-contract-test.mjs` exits 0 (8 cases). The new validator checks shape, enum, duplicate numbers/slugs; it does not read feed, sitemap, hub, JSON-LD or a companion projection policy. Its dedicated `.github/workflows/content-authoring-publication.yml` runs it for listed path changes; this is workflow configuration, not a claim about a particular CI execution.

Independent control: in `/tmp/series-redteam`, copy the exact validator, `data/series.json` (blob `8545e45b33f66e59222dd71040c2a28de4b6d43f`) and `feed-pastor-series.xml` (blob `58f2a96f5cfa01b4fe0fd0836d0d377cc7064d56`). Baseline `node scripts/series-membership-contract.mjs` exits 0; remove one feed `<item>` using Python `xml.etree.ElementTree` and run again: exit 0 with one feed item remaining. Then duplicate the slug of Pastor part 1 into part 2: exit 1, identifies duplicate. This demonstrates that the new check rejects a membership-schema mutation but is **not itself** the required one-surface projection guard. It does not prove that every other CI gate misses this feed mutation; those were not tested.

Reproduction of the feed control, from a scratch directory containing the three copied paths:

```sh
node scripts/series-membership-contract.mjs
python3 - <<'PY'
import xml.etree.ElementTree as ET
p='feed-pastor-series.xml'; t=ET.parse(p); c=t.getroot().find('channel')
c.remove(c.findall('item')[0]); t.write(p, encoding='unicode', xml_declaration=True)
PY
node scripts/series-membership-contract.mjs # exits 0, despite changed feed
```

Current source `node scripts/pastor-series-visual-parity-audit.js` exits 0; its name does not make this execution browser evidence. `.github/workflows/diotrophes-wave12-release.yml:83–84,115–127` explicitly extracts an historical validator at `aaf0ba7f` and runs it inside a detached historical boundary `fbd305a5`. Running the current working-tree `node scripts/diotrophes-wave12-release-contract.mjs` here exits 1 with many historical transaction assertions (e.g. search manifest counts 73→105 and exactly-one-Pastor-part assertion). That historical-transaction failure is **not** evidence of a current regression; it corroborates that this witness is not suitable as an unchanged current-state projection contract.

## Recommendation and boundary

Retain the existing systemic unit, acknowledge the typed-schema progress and update its stale description. Minimum closure remains: owner-declared core/companion inclusion rules per surface; current projection or a current-head comparison against that authority; positive case and one-surface missing/extra-member negative cases; preserve historical boundary witness separately. Verify actual built artifacts and applicable CI for any repair; do not claim production without live verification. Ownership: series/discovery and feed/sitemap maintainers; MAX integrates matrix disposition. No separate defect proposed.

Node v22.22.3, Python 3.11.2, Git 2.39.5 on Linux x86_64; all commands above executed locally. Product checkout remained clean. Scratch is disposable; exact steps are given above.
