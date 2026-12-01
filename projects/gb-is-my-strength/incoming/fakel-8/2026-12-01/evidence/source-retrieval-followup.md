# Source-retrieval follow-up — Fakel-8 / slot 8

**Check date:** 2026-12-01 UTC. **Status:** the initial intake is complete; historical source verification remains **OPEN**. This follow-up records new locators and bounded retrieval attempts. It does not close any historical case.

## Summary

| Case | New result | What remains unverified |
|---|---|---|
| «Баптист» №27 (1911) | Read the current MSCEHB text reconstruction; the IA BookReader preview visually confirms issue/date on page 0; metadata and a secondary bibliography search excerpt locate the scan and cite print pp. 210–211. A separate online index lists 1911 issues 26 and 28 but exposes no №27 link. | No visual reading of the Noskov scan page or printed folio; no independent provenance or court record. The seizure statement remains attributed to modern archive editors; index omission does not establish general absence. |
| «Братский вестник» №3 (1945) | Official Union list and legacy issue-list expose two official-host PDF routes; Calisphere and the Russian State Public Historical Library catalogue identify/index the issue. | Both delivery routes, DOI, and thumbnail did not open; the library catalogue is not a scan. P. 9, the image and its provenance remain unchecked. |
| Ligukalns / 1972–1974 | Search-index snippets expose a 1972 arrest claim and a separate 1974 petition; University of Toronto’s samizdat catalogue identifies 1975 no. 21 as a 52-page issue and lists OSA copy AS 2221. | Neither PDF nor catalogued copy was visually read; snippet layout and event identity remain unresolved. The 1974 event is not re-dated. |

## 1. «Баптист» №27 — text reconstruction and scan locator

### Text actually read

The current MSCEHB [digital issue reconstruction, page 1](https://mscexb.ru/newspaper-cms/view-newspaper.php?id=paper-1767397762-461ce8&page=1) and [page 7](https://mscexb.ru/newspaper-cms/view-newspaper.php?id=paper-1767397762-461ce8&page=7) were fetched as text. The first page is labelled “Нужно работать”; the page-7 viewer slot is labelled “Статья 7 из 17” and displays Федор Носков’s “Автобиография и исповедь сектанта.” The page itself states that this was an article from confiscated «Баптист» №27, 1911, “из-за которой был изъят весь номер.” The [separate article page](https://mscexb.ru/автобиография-и-исповедь-сектанта-брат-федор-носков) repeats that statement.

This is a direct reading of a **modern online text reconstruction**, and confirms what that archive says. It is not an independent contemporary seizure notice, a court record, or a visual reading of a 1911 printed page. The `page=7` URL is the archive’s internal page/entry position; do not equate it with a printed folio until the page image is checked. Attempts to add `view=scan` and `mode=scan` still returned text, not a scan image.

### Internet Archive metadata

The [IA item](https://archive.org/details/27-1911) and its [metadata endpoint](https://archive.org/metadata/27-1911) identify a 12-image JP2 derivative and list an image-container PDF named `27 1911.PDF` (69,649,408 bytes; metadata MD5 `a0a554e35abd863ebb33fafbe46ac5e4`, SHA-1 `3949942c50824b598fd5d17c3f80533eed3c0e9f`), with `ppi=600`. The item title and OCR label the object as «Журнал Баптист №27 от 29 июня 1911 года». The BookReader preview of page 0 was visually legible enough to confirm the heading №27 and date 29 June 1911; it does not show the Noskov article. These are identity/retrieval clues, not proof of the uploaded copy’s provenance, printed pagination or confiscation history. An IA metadata field marking a file as an uploaded “original” describes the stored file’s role, not historical authenticity.

The IA detail page exposed the item shell, first-page text/OCR and an image endpoint. Direct retrieval of the 12-page PDF from `archive.org`, the metadata-listed `ia600109.us.archive.org` item path, and the alternate `dn710304.ca.archive.org` mirror returned HTTP 422; the page-image endpoint did not load in this pass. Thus **the scan is located but the relevant scan page has not been visually read**. The MSCEHB viewer labels article entries (“Статья 7 из 17”), while IA metadata lists 12 image pages; these are different units and cannot be compared as printed pagination.

The current [publisher archive page for «Баптист»](https://baptist.org.ru/izdaniya/baptist/) returned issue links through 1910 №5 in its fetched text, not the target 1911 №27. A separate [Russian Baptist journal index](http://rusbaptist.stunda.org/baptist.htm) lists 1911 PDF links for nos. 1–26 and 28–49, with no №27 entry in the fetched list. An exact-issue image-search pass surfaced generic journal-cover images, not the Noskov page. These are bounded index/search observations, not evidence that the issue or scan is absent elsewhere. A search-index excerpt for an [MSU bibliography page](http://uni-persona.srcc.msu.ru/site/research/zajonchk/tom3_1/V3P11940.htm) cites the Noskov text in «Баптист», 1911, №27, pp. 210–211; the page itself did not open. Treat this as a secondary locator for future scan work, not visual verification.

### Current safe result

A modern archive explicitly attributes the seizure to the Noskov article; an IA scan record for the issue is now locatable. The page images, physical-copy provenance and independent legal cause remain **HOLD**. Retain the attribution in the safe wording in [`historical-claims.md`](historical-claims.md); do not shorten it to an independently verified fact.

## 2. «Братский вестник» №3 — official PDF linked, not opened

The [official Union journal list](https://baptist.org.ru/izdaniya/bratskij-vestnik/) links to [«Братский вестник» 1945 №3 PDF](https://baptist.org.ru/wp-content/uploads/2026/02/bratskiy-vestnik-1945-3.pdf). A [legacy issue-list page](https://baptist.su/izdania/bratskiivestnik) exposes a second official-host route, [`/_service/33957/.../Bratskiy-vestnik-1945-3.pdf`](http://baptist.org.ru/_service/33957/download/id/291581/name/Bratskiy-vestnik-1945-3.pdf). Fetch attempts for the WordPress URL (including `?download=1`) and the service route did not return the PDF; this is a retrieval-tool result, not evidence that the file is unavailable.

The [Calisphere item page](https://calisphere.org/item/aa1b1605dda2a0f63efbd30884debf4e/) was successfully read as catalogue metadata. It identifies title «Братский вестник, 1945, № 3», type `text`, contributor-PDF identifier `pcra-uets-brotherlyHerald45-3-1.pdf`, and approximate dates `1945-09?/1945-12?`. Its source DOI and thumbnail are linked, but the contributor DOI and thumbnail request returned HTTP 500; the item page itself is not a scan. The earlier Calisphere clip and manifest endpoints also did not yield image/page data.

A [Russian State Public Historical Library search record](https://unis.shpl.ru/Pages/Search/BooksIndex.aspx?Id=117177) displays the journal’s bibliographic record and child entries for 1945 nos. 1, 2, and 3. This is an additional catalogue locator, not a page-level copy or confirmation of the August event; no scan or item-level p. 9 was exposed in the fetched page.

The [MBChurch web transcription](https://mbchurch.ru/publications/brotherly_journal/152/) contains the statement that the solemn act took place on **24 August**. It is still a transcription. The Commons description gives 25 August and cites №3, p. 9. No page-9 scan or source photograph was compared, so the 24/25 August question remains **OPEN**.

## 3. 1975 bulletin text extract — a 1972 lead, not a verified correction

Search-engine indexed text associated with the 1975 bulletin PDF [1](http://propovednik.com/media/mp3/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0/%D0%91%D1%8E%D0%BB%D0%BB%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%20%D1%81%D0%BE%D0%B2%D0%B5%D1%82%D0%B0%20%D1%80%D0%BE%D0%B4%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%20%D1%83%D0%B7%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%201970-1987/1971-1977%20%D0%A1%D0%B8%D0%BD%D1%8C%D0%BA%D0%B0/021-1975.pdf) identifies issue 21 (Moscow, 1975) and exposes the sentence: “24. 10. 1972 г. на хуторе Лигукалнс Цесисского р-на, Латвийской ССР, были арестованы семь сотрудников нашего издательства «Христианин». А печатное оборудование и материалы были конфискованы.” Other search results for the same PDF expose text about the Gauer household, a 1975 interrogation, and a petition ending “Декабрь 1974 г.” A separate result for bulletin file `024-1975.pdf` [2](https://propovednik.com/media/mp3/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0/%D0%91%D1%8E%D0%BB%D0%BB%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%20%D1%81%D0%BE%D0%B2%D0%B5%D1%82%D0%B0%20%D1%80%D0%BE%D0%B4%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%20%D1%83%D0%B7%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%201970-1987/1971-1977%20%D0%A1%D0%B8%D0%BD%D1%8C%D0%BA%D0%B0/024-1975.pdf) exposes a family petition dated 23 October 1974. These are search-index extracts with no page-layout context; the PDF itself remains unread.

The [University of Toronto Project for the Study of Dissidence and Samizdat catalogue](https://samizdat.library.utoronto.ca/content/biulleten-soveta-rodstvennikov-uznikov-evangelskikh-khristian-baptistov-sssr) independently records the bulletin series and lists no. 21/1975 as OSA reported copy `AS 2221`; its issue-specific [catalogue record](https://samizdat.library.utoronto.ca/content/biulleten-soveta-rodstvennikov-uznikov-evangelskikh-khristian-baptistov-sssr-1975-no-21) gives 52 pages. The fetched pages provide bibliographic/holding metadata, not the issue text or a scan. They give a concrete archival locator to pursue; they do not confirm that the 1972 sentence or 1974 petition is printed on a particular page.

The [Blinken OSA parent-series record](https://catalog.archivum.org/catalog/x99wA6Qq) identifies collection `HU OSA 300-85-9` (“Published Samizdat”), says access is “Not Restricted” and reproduction is allowed for non-commercial purposes at the series-record level, and notes that items are usually described individually with provenance/reference material. The fetched parent record did not expose an AS 2221 item page or digitized issue. Its collection-level access/reproduction statement is not an item-specific rights determination.

These are **search-index/OCR snippets, not a read PDF**. `fetch_page` failed on both the HTTP and HTTPS forms of `021-1975.pdf`. In the connected Drive, searches for `name contains '021-1975'`, `name contains '1971-1977'`, `fullText contains 'Лигукалнс'`, `fullText contains '24.10.1972'`, and `fullText contains 'Гауэр'` returned no target. These are bounded searches, not evidence of archival absence.

The already-read contemporary XTC 34/15 account reports a 24 October **1974** raid and names a farm belonging to the Birr couple. The 1975 indexed extract gives **1972** and separately mentions Gauer. Possibilities include distinct operations/households, a typographical or OCR error, or snippet concatenation/context loss. The scan’s page layout and text must be read before deciding. This new lead does **not** change the current 1974 report or resolve the 9 / 15.9 tonne and publication-type questions.

## Access boundaries and non-actions

- No source PDF or scan was downloaded into this intake; no new binary files were added.
- No Drive files were created, edited, shared or deleted. No archive or source-holder was contacted; no paid copy was ordered.
- Product, Research and peer PRs were not changed. This follow-up is evidence-only on the current AuditRepo branch.
- A page-fetch failure, a zero-result Drive query, a missing link in one catalogue page, or a search snippet does not prove privacy, nonexistence, or general unavailability.

## Next retrieval queue

1. Visually open the IA scan page containing the Noskov article; use the secondary bibliography’s pp. 210–211 only as a page locator, then compare the actual folio/masthead to the MSCEHB reconstruction and OCR and establish digitization provenance. Keep the 1912 legal sequence on HOLD until a court or independent press record is found.
2. Retrieve and inspect the official 1945 №3 PDF or a controlled archival copy; read p. 9, compare the photo and date, and assess source provenance/rights separately.
3. Use the University of Toronto catalogue’s OSA `AS 2221` locator to seek a controlled copy of 1975 no. 21, then visually inspect pages around the 24.10.1972 statement; inspect the separate 1974 petition materials and determine whether these are separate operations or an error before updating the event chronology.
4. Continue the separate search for the Latvian search/seizure protocol, inventory and court file; leave 1971 OSA AS 878/879 pages on HOLD until acquired and read.
