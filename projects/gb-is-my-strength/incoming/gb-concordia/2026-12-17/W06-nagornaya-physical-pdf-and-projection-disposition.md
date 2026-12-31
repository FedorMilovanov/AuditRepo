# GB CONCORDIA W06 — Nagornaya physical PDF and projection disposition

2026-12-17. Independent SYSTEM research adviser, mandate #609 comment 7818113742; MAX sole integrator. Product MAIN and production e86fac109c7d6888d60c0e4c47925e387daf42ca, AuditRepo MAIN observed 221c7d986dfdd98a5d69fa8e7171b373401908c9; existing evidence #771 parent 25589e040e7af2512f5f9cd01ccc5191544ce75f. No Product writes, second writer, new lane, dispatch, merge or MASTER decrement.

## 1. Ownership / candidate boundary

#2580 remains open, exact c9855b9f74176a61743884c99d1f04571bd3903c, 10 files, mergeable. No new candidate certification claimed. W05 independent scope comparison preserved; ERGON sole assigned writer. #2578 existing shared floating-control issue owns W03 extension. No new MAX authorization for W04 state migration observed; no parallel implementation.

VERITAS W31 #7819724336: #2525 exact b218be0d, 22/34 hosted workflows success, 4 running, 8 queued at that reported checkpoint. W57 job154619331437 and Print job154619330042 terminal PASS, physical PDF URI 14/14 and print raster matrices PASS as reported by VERITAS. That is not independent W06 certification of the candidate. Direct #2525 diff inspection: sole print/projection-named changed file scripts/print-pagination-contract.mjs, change at lines1511ff concerns W57 private note editor and toolbar; shared projection and summary owner are not changed. W57 print success does not establish collapsed-summary semantic parity, and this is not evidence that the whole PR has a failed print gate. Do not duplicate VERITAS work or broaden #2580 scope.

## 2. Bounded actual PDF generation, not merely print media emulation

Question from W05: do the five theses actually disappear from final PDF when the summary is closed, or is the discrepancy confined to projection authority?

Workstation online. First capability probe PID41584 terminated early without opening browser or making PDF because PyMuPDF unavailable. PID23492 read-only capability probe found installed Poppler pdftotext and pdftoppm (26.09.0) plus PIL. No package installation, build, source or owner browser changes. Used Poppler instead.

PID27296 ran 10.10s, exit0, headless Chrome 158.0.8127.109 through Playwright, fresh disposable context desktop 1440x900, reduced motion, SW blocked. Actual unmodified /nagornaya/chast-1/ HTTP200; await GBReaderProjection v1 and canonical summary disclosure, fonts ready. Production pointer before and after identical e86fac109. Capture closed state, call page.pdf(format=A4,prefer_css_page_size=true,print_background=true), capture screen state after actual beforeprint/afterprint events, focus native summary button and press Enter, wait open, generate second PDF same options, capture restored state. No native OS dialog, no actual printer, no audio. Two PDF files and page 1 PNGs generated in Python TemporaryDirectory and removed on exit; hashes/results below are retained evidence, not a durable copy of PDFs or gallery. Full visual manual inspection not performed, no claim of pixel parity.

Each actual PDF parsed with pdftotext UTF-8, -bbox-layout for text coordinates, pdftoppm -r 96 for first page rendering. For each of five normalized original thesis strings search full text after removing whitespace, soft hyphens, zero-width spaces and hyphens (line-wrap tolerant), then search first five words in PDF word order; compute union bounding rectangle and check positive geometry inside page. Normalized full extracted-document text SHA256 compares whitespace-normalized text (not stripped punctuation). Theses ordered original DOM JSON hash ca51d0d69186302cdab324d172ed0d95e677d2efbc42dc3b4dbc49b24e9c614a, unchanged before/after both PDF generations.

| Measurement | Closed | Open |
|---|---:|---:|
| Screen summary height before/after print |0 / 0|243.515625 / 243.515625|
| Screen aria-hidden / inert before/after |true / true|false / false|
| Summary nodes from getPrintNodes before/after |0 / 0|5 / 5|
| Summary nodes from getTtsSegments before/after |0 / 0|5 / 5|
| beforeprint/afterprint event projection count |0 / 0|5 / 5|
| Actual PDF pages (all text-bearing) |18|18|
| PDF page size pt |595.919980 x 842.880000|same|
| Full thesis strings located |5/5|5/5|
| Positive prefix rects in page 1 |5/5|5/5|
| PDF byte length |2414499|2415589|

Closed and open: normalized full extracted PDF text SHA256 identical 29fa11e441c67f1b552139af19a832930ad7456b0769e0dfda245ef6bdedb823. All five thesis prefix rects exactly identical (xMin,yMin,xMax,yMax PDF points, page1):
1. [80.5,347.94,266.97,361.38]
2. [80.5,386.19,356.72,399.63]
3. [80.5,424.44,296.46,437.88]
4. [80.5,462.69,245.51,476.13]
5. [80.5,500.19,218.39,513.63]

Closed PDF SHA256 7e65fccc21ef3860e22b322cd70f9c098dd11067e503b338c5f7401f8e60e19e.
Open PDF SHA256 62d776447255ef14195c1c1d1591547c6847dc7061578e2c2db456c05827d752.
Closed page1 PNG SHA256 d4530278fe1d6bebcd5f07a5344d9a616aaaa36665800b17d9f9b4b84e3c127c (97037 bytes).
Open page1 PNG SHA256 b85b46cebce5cec82d1724258946f5d7be6bb823761fced0ca0792222e77320b (97163 bytes).
Raster hashes differ; cause not determined, not visually inspected; do not infer identical page pixels or complete visual parity. No full candidate-build comparison, other chapter/engine/PDF profiles or OS-native print dialog acceptance. Actual page1 render completed in both cases.

## 3. Source and acceptance disposition

W05 observation validated in actual Chromium PDF: print content is preserved even while semantic print API excludes it. This is a bidirectional semantic/rendered parity issue, not demonstrated PDF content loss. Existing SYS-READER-PRINT-EXCLUSION-POLICY-PARITY remains OPEN; attach evidence as a manifestation, no new row. Preserve actual existing PDF behavior, do not implement "parity" by removing thesis content from paper.

Exact MAIN src/runtime/reader-projection.js:75–100, print hard exclusions include aria-hidden=true; normal reader EXCLUDE_SELECTOR includes same. Canonical disclosure changes aria-hidden/inert in js/reader-preferences.js; printing CSS expands panel irrespective of screen state. Physical print geometry has separate owner src/runtime/print-pagination-geometry.js, beforeprint / media / afterprint lifecycle; it need not consume getPrintNodes as physical layout owner. scripts/reader-projection-source-contract.mjs RP-PRINT-01/02 verify owner separation and semantic API presence; browser contract checks fixture inclusion/exclusion and authored summary markers/content but not this exact collapsed/open output parity. Keep existing print ownership and accessibility state, narrow proposed policy to approved canonical disclosure content, not a global aria-hidden bypass. TTS/search policy decisions and actual TTS playback/static index remain independent questions.

For future repair acceptance: same physical PDF text, positive page geometry, no new exclusions, unchanged screen disclosure/focus after print; closed/open getPrintNodes parity with explicitly approved paper content; negative hidden/aria-hidden decorative UI/quiz fixtures must still be excluded. Existing projection and print contracts should be extended, not duplicate test runners. Full 3-engine/actual PDF matrix only under assigned writer and approved hosted resource policy. No changes proposed to #2580 ten-path consumer lane as a condition of this finding alone; MAX owns release risk classification and separate semantic repair assignment.

## 4. Status

W06 research question resolved for one actual production chapter: all 5/5 theses retained in both 18-page PDFs, no actual text loss shown, actual semantic API disagreement remains. Physical PDF evidence replaces W05's geometry-only uncertainty for this single bounded route. Raster equivalence and other routes/engines not certified; PDFs ephemeral, results retained in report. W04 legacy settings repair still awaiting specific writer admission; #2580 independent certification and #2525 release gates remain open. No Product mutations, new issue, MASTER count change or integration claim.
