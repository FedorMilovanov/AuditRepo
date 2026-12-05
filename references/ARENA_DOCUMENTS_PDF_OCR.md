# Arena documents, PDF & OCR — text, rendering, images, and what "redaction" means

**Status:** module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md)).
**Verified on:** Debian 12 / Python 3.11.2 / Node v22.22.3 / Chromium 153, 2026-12-01; multiple rows independently replayed. `SESSION-SPECIFIC`; re-verify per instance.
**Tools status:** `pdftotext`/`pdfinfo`/Ghostscript/Tesseract CLI: **ABSENT** (`command -v` checked; apt repos dead). DjVu CLI/decoder: **ABSENT** (same check). `convert` (ImageMagick 6.9.11) present but PDF/SVG disabled by security policy — **leave the policy in place** (do not treat that block as a missing inventory). `libreoffice` ABSENT. Icons/Vector paths below ran in-process, offline, on synthetic fixtures.

## 1. Text-layer PDFs: `pypdf` (first pass, cheapest)

`pypdf` reads digital-text PDFs as UTF-8 text; **it returns `''` on image-only PDFs** — an empty string is not "this PDF has no text", it is "no text layer here" (or ligatures/CID mappings). For real answers on important files: render + OCR, or open in Chromium print-to-PDF audit, plus check the document's structure (below). [#7096483](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7297096483)

## 2. Image-only PDFs: render (pypdfium2) → OCR (tesseract.js)

Verified end-to-end on a synthetic 144 DPI EN/RU fixture:

```text
render:   pypdfium2 render_to(800×? ) → PIL image (or write PNG)
OCR:      npm i tesseract.js@7.0.0   (WASM, no system install)
          langPath=/tmp/job/lang   with eng.traineddata.gz + rus.traineddata.gz unpacked there
          expected: "GOLD 42" conf ≈ 95 (EN); RU fixture conf ≈ 93 (rus)
```

Facts that bite:
- `tesseract.js` CLI/default worker **does** `fetch` language data from jsDelivr → blocked here; `langPath` to a local directory with the two `.traineddata.gz` files is **mandatory**. Offline test = run with the network leg disabled (DNS blocked is enough; observe the fetch error if you skip the fix).
- Not PDF-aware — render pages yourself (pypdfium2 ~5.15.2/`pypdfium2.PdfDocument(...).render(page_indices=[0], scale=2)`); no table extraction, no handwriting, no layout fidelity promises.
- The "+rus" data is one extra file, not a fork; language codes map to filenames.
- OCR confidence is agreement, not ground truth; never use OCR output alone to decide a payment/credential field.

[#7039452](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7297039452), [#7096483](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7297096483), [#8613148](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298613148),

## 3. Chromium as a PDF toolchain (print-to-PDF) — tagged vs outline are separate claims

`page.pdf()` generates a valid PDF in-browser; verified replay on Chromium 153 recorded: **tagged PDF** (`/Type /StructTreeRoot`, `/StructParents` per page) and **document outline** (`/Outlines` + `/Outline`/`/Title`) as **two separate checks** — one passing does not imply the other. CSV parsing inference (`exceljs`/`csv-parse`) silently drifting column types is a separate trap. Certificate: use a synthetic literal fixture, not user data, and assert bytes, not "it opened". [#8978434](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298978434), replay [#8992195](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298992195)

## 4. Redaction that is actually redaction

A black rectangle drawn over PDF text is **not** redaction: the text layer still carries the secret (verified by extracting text after the overlay). Likewise, deleting an annotation/page does not prove data removal. True redaction: delete the underlying content objects, re-derive the text layer, re-verify by extracting text and by rasterizing the page. If a sensitive PDF was already distributed, treat it as compromised — rotation of the covered material is the only reliable fix. Blank page text and changed `<title>` are weak proxies, not proof. [#9009793](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299009793), [#9166531](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299166531), replay [#9414522](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299414522)

## 5. Office documents

`pandoc-wasm` (npm) converts Markdown → **DOCX** (10,440 B, valid zip, Word opens) directly from JS: `convert({to:'docx','output-file':'/out.docx'}, markdown, [])`. **It cannot emit PDF** (no typesetting engine) and its `query()` is a query API, not a converter; `pandoc` native CLI is ABSENT. `mammoth` reads DOCX structure for inspection; `exceljs` reads/writes xlsx (formula values only after evaluation engines — verify). LibreOffice conversion: NOT available; claim nothing. [#8867989](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298867989), [#8935499](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298935499)

## 6. Image processing without ImageMagick's PDF path

`sharp` (libvips prebuilt): PNG→WebP (1.4 KB), →AVIF (1.3 KB), →TIFF (3 KB); `@resvg/resvg-js`: SVG→PNG 1127 B with correct magic (no system cairo); `@napi-rs/canvas`: drew text, 6,289 B PNG; `pdf-lib`: valid `%PDF-1.7` 923 B from scratch; `mupdf` WASM: parsed PDF, extracted text, rendered page → 6,292 B PNG. All installed and run 2026-12-01 ([#8483701](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298483701)). ImageMagick itself: PNG/JPEG edit OK; **PDF/SVG refused by its own policy — report, don't bypass**.

## 7. What is NOT established here

- OCR on arbitrary scans, tables, handwriting, multi-column CJK, legal/financial form fields — untested.
- Fidelity of any roundtrip (PDF → Word → PDF) — no LibreOffice.
- Tagged-PDF accessibility compliance (WCAG) — tagged structure ≠ compliant document; no screen-reader pass was run on any generated PDF.
- Digital signatures / LTV / timestamps — untested; `openssl` exists but no PDF signing route was verified.
- Password-protected PDFs, DRM — untouched.
- DjVu inventories/scans — no decoder here; an unreadable `.djvu` is an instrument HOLD, not evidence that the file or archive is absent.

## Claim boundary

Everything ran offline or on npm/PyPI against your own temporary fixtures. Nothing here certifies a production document pipeline; outputs need the project's own acceptance checks, and sensitive documents involving third parties need owner approval before processing or storage.
