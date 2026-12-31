# Evidence — external first-source checks (2026-12-01, UZZIEL-7)

## CSBI (Chicago Statement on Biblical Inerrancy) text verification

Claim under test: Nagornaya-4 (`NagornayaChast4MainShell.astro`) cites CSBI Articles VIII, XIII, XVIII.

Independent public texts consulted 2026-12-01 (two+ copies each):

- Article VIII: "We affirm that God in His work of inspiration utilized the distinctive personalities and literary styles of the writers whom He had chosen and prepared. We deny that God, in causing these writers to use the very words that He chose, overrode their personalities."
  — https://www.mbts.edu/about/beliefs/chicago-statement/ ; https://swbts.edu/affirmed-statements/chicago-statement/
- Article XIII (second denial): "We further deny that inerrancy is negated by Biblical phenomena such as a lack of modern technical precision, irregularities of grammar or spelling, observational descriptions of nature, the reporting of falsehoods (for example, the lies of Satan), the use of hyperbole and round numbers, the topical arrangement of material, variant selections of material in parallel accounts, or the use of free citations."
  — https://www.thegospelcoalition.org/themelios/article/the-chicago-statement-on-biblical-inerrancy/ ; https://www.mbts.edu/about/beliefs/chicago-statement/
- Article XVIII (denial): "We deny the legitimacy of any treatment of the text or quest for sources lying behind it that leads to relativizing, dehistoricizing, or discounting its teaching, or rejecting its claims to authorship."
  — https://www.thegospelcoalition.org/themelios/article/the-chicago-statement-on-biblical-inerrancy/ ; https://www.moodybible.org/beliefs/chicago-statement-biblical-inerrancy/

Disposition: Articles VIII and XIII translations in the site are faithful with correct numbering (PASS).
Article XVIII quotation in the site drops "any treatment of the text or" and the final alternative
"or rejecting its claims to authorship" without marked omissions (finding F3 in REPORT.md).

## Jud 1:3 edition reference

`data/bible/public-domain-russyn.json` → `books.JUD['1:3']`:
"Возлюбленные! Имея все усердие писать вам о… я почел за нужное написать вам увещание - подвизаться за веру, однажды преданную святым."
Site quote in `src/content/articles/kod-da-vinchi.mdx:257` renders "подвизайтесь" (imperative) as direct speech (finding F1).

## Registry↔files check (finding F4)

18 `data/bible/books.json` entries point to non-existent `data/bible/synodal/*.json`;
3 existing files unreachable due to name drift: sudei.json vs 'sudey', mihei.json vs 'mihey', iezekiil.json vs 'iizikil'.
Runtime witness: `createBibleResolver()` from `src/lib/bible-reference-core.mjs` — corpus size 300,
`resolve('Суд. 1:16')` → record=MISSING while `data/bible/synodal/sudei.json` exists.
Reader-impact narrowed via `src/components/reader-platform/ScriptureDataProjection.astro`:
reader tooltips project through `createPublicSynodalResolver` (full RUSSYN), so tooltip text is unaffected.
