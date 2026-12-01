# Source-retrieval follow-up — Fakel-8 / slot 8

**Check date:** 2026-12-01 UTC. **Status:** the initial intake is complete; historical source verification remains **OPEN**. This follow-up records new locators and bounded retrieval attempts. It does not close any historical case.

## Summary

| Case | New result | What remains unverified |
|---|---|---|
| «Баптист» №27 (1911) | Read the current MSCEHB text reconstruction; the IA BookReader preview visually confirms issue/date on page 0; metadata and a secondary bibliography search excerpt locate the scan and cite print pp. 210–211. A separate online index lists 1911 issues 26 and 28 but exposes no №27 link. | No visual reading of the Noskov scan page or printed folio; no independent provenance or court record. The seizure statement remains attributed to modern archive editors; index omission does not establish general absence. |
| «Братский вестник» №3 (1945) | Official Union list and legacy issue-list expose two official-host PDF routes; Calisphere and the Russian State Public Historical Library catalogue identify/index the issue. | Both delivery routes, DOI, and thumbnail did not open; the library catalogue is not a scan. P. 9, the image and its provenance remain unchecked. |
| Ligukalns / 1972–1974 | Baylor Quartex no. 21/1975 is located (record 1041488; IIIF manifest says 72 pages). Its transcript for selected item 1041522 OCRs the date as 24.10.1972 and says seven Christianin workers were arrested at Ligukalns with printing equipment/materials confiscated; another selected transcript mentions a Gauer interrogation in January 1975. XTC 34/15 was fetched and read as a separate 24.10.1974 account. | No page image or printed folio visually checked; selected Quartex item IDs were not mapped to manifest canvas order. The shared date/place/publisher/seven workers/equipment details make a single-event hypothesis plausible, but the year and event identity remain unresolved; do not conflate or correct. Toronto’s 52-page standalone and 70-page combined records remain unreconciled with Baylor’s 72-page manifest. |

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

## 3. Baylor Quartex no. 21/1975 — transcript read, page images not visually checked

### Record and pagination

The [Baylor Quartex record 1041488](https://digitalcollections-baylor.quartexcollections.com/Documents/Detail/biulleten-soveta-rodstvennikov-uznikov-evangelskikh-khristian-baptistov-v-sssr-no.-21-1975/1041488) title and description identify issue no. 21 (1975). Its [IIIF manifest](https://iiif.quartexcollections.com/digitalcollections-baylor/iiif/9a9ff293-a5da-4ae5-a160-97b57b51afef/manifest) contains 72 canvases; its physical-description field says 72 pages, and the Digital ID is `ml-keston-doc_su-ini-bulletin-021-022_1975`. Toronto catalogs a standalone no. 21 as 52 pages and combined nos. 21–22 as 70 pages. The relation between these records, the Baylor scan, and the printed foliation is unresolved; do not infer the exact contents or issue boundary from the Digital ID alone.

The direct [OSA AS 2221 record](https://catalog.archivum.org/catalog/N86Jo2e5vd) identifies `HU OSA 300-85-9:56/8`, Russian issue no. 21 (1975), and displays `Not Restricted` / `In Research Room`; it does not supply a scan. The Toronto catalogue records AS 2221 as OSA’s reported copy and supplies only bibliographic/page-count metadata. These are locators and access-state metadata, not page-level witnesses. The parent-series non-commercial reproduction statement is not an item-specific rights clearance.

### Quartex transcript actually read

A quoted full-text search for Cyrillic `Лигукалнс` locates Baylor record 1041488 and opens the selected [item 1041522 view](https://digitalcollections-baylor.quartexcollections.com/Documents/Detail/biulleten-soveta-rodstvennikov-uznikov-evangelskikh-khristian-baptistov-v-sssr-no.-21-1975/1041488?item=1041522). The visible Transcript panel is very noisy OCR. It appears to render `24.10.1972 г.` and says seven employees of the «Христианин» publishing house were arrested at Ligukalns, Cēsis district, Latvian SSR, and that printing equipment and materials were confiscated. The OCR is split across lines and contains obvious recognition errors; this is a reading of Baylor’s extracted transcript, **not** a visual reading of the printed page, and the year/name spelling/wording may be wrong.

I also fetched transcript views for selected items 1041521, 1041523–24, 1041525 and 1041528. Items 1041521 and 1041523 yielded cover/title-like OCR, item 1041524 a death notice, and items 1041525/1041528 further Gauer-related text; item 1041528 appears to describe witnesses questioned on 21 January 1975 in connection with the Gauer household and a Ligukalns address. The item values did not expose a reliable mapping to the IIIF canvas ordinal or printed folio. These selected views therefore do **not** establish that those items are physically adjacent to the `Лигукалнс` hit, and they are all transcripts within the same digital object, not independent witnesses.

### Image retrieval and comparison with XTC 34/15

The IIIF manifest supplies image-service URLs, but `fetch_page` returned a raw JPEG response rendered as escaped binary rather than a reviewable page image. A local Python URL fetch failed with a TLS/SSL EOF; image search did not surface the target scan. I could not visually inspect the matching canvas or its neighbors, and I did not identify its printed folio. This is a tool/retrieval limitation, not evidence that Baylor’s scan or other copies are unavailable.

The fetched and read [«Хроника текущих событий» 34/15](https://wikilivres.ru/%D0%A5%D1%80%D0%BE%D0%BD%D0%B8%D0%BA%D0%B0_%D1%82%D0%B5%D0%BA%D1%83%D1%89%D0%B8%D1%85_%D1%81%D0%BE%D0%B1%D1%8B%D1%82%D0%B8%D0%B9/34/15) is dated 31 December 1974 and reports a 24 October **1974** raid at the Ligukalis farm in Cēsis district, Latvian SSR, owned by the Birr spouses. It describes a Christianin print shop, a homemade press, 9 tonnes of paper, 15,000 printed Gospels and seven named arrested workers. It attributes the arrest list to *Бюллетень* no. 18 (1974). This contemporary samizdat account is not an official seizure protocol or court record.

The Baylor OCR and XTC text share the day/month (24 October), locality/district, Christianin press, seven workers and seizure of printing equipment/materials, but differ by two years (1972 vs. 1974); XTC also supplies quantities and names not present in the reviewed Baylor OCR excerpt. A single event with a misread or misprinted year is plausible, as are separate episodes. The OCR and metadata cannot decide between them. Do **not** silently change 1972 to 1974, merge the accounts, or treat the extracted text as a visually verified source. The 1975 Gauer/interrogation excerpts and the search-indexed December 1974 petition add context but do not resolve chronology.

### Earlier retrieval leads still relevant

Search-indexed text for Propovednik’s [021-1975.pdf](http://propovednik.com/media/mp3/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0/%D0%91%D1%8E%D0%BB%D0%BB%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%20%D1%81%D0%BE%D0%B2%D0%B5%D1%82%D0%B0%20%D1%80%D0%BE%D0%B4%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%20%D1%83%D0%B7%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%201970-1987/1971-1977%20%D0%A1%D0%B8%D0%BD%D1%8C%D0%BA%D0%B0/021-1975.pdf) surface the 1972 wording, Gauer material, a 1975 interrogation and a petition ending “Декабрь 1974 г.” The [1971–1977 folder listing](https://propovednik.com/library?album=14578) lists `021-1975.pdf` as 1.76 MB; direct fetches of that issue PDF did not return pages. A separate indexed [024-1975.pdf](https://propovednik.com/media/mp3/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0/%D0%91%D1%8E%D0%BB%D0%BB%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%20%D1%81%D0%BE%D0%B2%D0%B5%D1%82%D0%B0%20%D1%80%D0%BE%D0%B4%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%20%D1%83%D0%B7%D0%BD%D0%B8%D0%BA%D0%BE%D0%B2%201970-1987/1971-1977%20%D0%A1%D0%B8%D0%BD%D1%8C%D0%BA%D0%B0/024-1975.pdf) surfaces a family petition dated 23 October 1974. These snippets remain page-context-free, not additional visual readings. The Russian Baptist [archive index](http://rusbaptist.stunda.org/08.htm) links the compiled 1971–1987 [`Bulleten-SRU.pdf`](http://rusbaptist.stunda.org/Bulleten-SRU.pdf); direct HTTP/HTTPS fetches returned HTTP 422. Bounded Drive queries for `021-1975`, `Bulleten-SRU`, `Бюллетень`, `Лигукалнс`, `24.10.1972` and `Гауэр` found no candidate copy. These retrieval failures and zero-results do not prove archival absence.

## Access boundaries and non-actions

- No source PDF or scan was downloaded into this intake; no new binary files were added.
- No Drive files were created, edited, shared or deleted. No archive or source-holder was contacted; no paid copy was ordered.
- Product, Research and peer PRs were not changed. This follow-up is evidence-only on the current AuditRepo branch.
- A page-fetch failure, a zero-result Drive query, a missing link in one catalogue page, or a search snippet does not prove privacy, nonexistence, or general unavailability.

## Next retrieval queue

1. Visually open the IA scan page containing the Noskov article; use the secondary bibliography’s pp. 210–211 only as a page locator, then compare the actual folio/masthead to the MSCEHB reconstruction and OCR and establish digitization provenance. Keep the 1912 legal sequence on HOLD until a court or independent press record is found.
2. Retrieve and inspect the official 1945 №3 PDF or a controlled archival copy; read p. 9, compare the photo and date, and assess source provenance/rights separately.
3. Visually inspect Baylor’s matching 1975-bulletin page and true neighboring canvases: map selected item 1041522 to its IIIF canvas/printed folio, check the year against the image, and read the surrounding pages for the petition date/context (including the December 1974 and January 1975 Gauer material). Then compare with XTC 34/15 without merging the 1972/1974 claims prematurely. If the viewer cannot supply usable pages, pursue Baylor’s published high-resolution research-image route or a controlled Toronto/OSA `AS 2221` copy; no request has been sent.
4. Continue the separate search for the Latvian search/seizure protocol, inventory and court file; leave 1971 OSA AS 878/879 pages on HOLD until acquired and read.
