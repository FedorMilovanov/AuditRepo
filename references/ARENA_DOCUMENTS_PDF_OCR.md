# Arena documents, PDF & OCR — text, rendering, images, and what "redaction" means

**Status:** module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md)).
**Verified on:** Debian 12 / Python 3.11.2 / Node v22.22.3 / Chromium 153, 2026-12-01; multiple rows independently replayed. `SESSION-SPECIFIC`; re-verify per instance.
**Tools status:** `pdftotext`/`pdfinfo`/Ghostscript/Tesseract CLI: **ABSENT** (`command -v` checked; apt repos dead). `convert` (ImageMagick 6.9.11) present but PDF/SVG disabled by security policy — **leave the policy in place**. `libreoffice` ABSENT. Icons/Vector paths below ran in-process, offline, on synthetic fixtures.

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

## Claim boundary

Everything ran offline or on npm/PyPI against your own temporary fixtures. Nothing here certifies a production document pipeline; outputs need the project's own acceptance checks, and sensitive documents involving third parties need owner approval before processing or storage.

## 8. Dated append 2026-12-13 — W11+ documents, OCR and real connected-drive PDF

**Status:** `PARTIAL` overall; local fixture pipeline `VERIFIED_SESSION_SPECIFIC`; connector text extraction `VERIFIED_SESSION_SPECIFIC`.

- [`document-stack.json`](../verification/arena-capability-expansion-2026-12-13/results/document-stack.json): 7/7 local checks — reportlab real-text PDF with a table → pypdf text; PDFium page render; image-only PDF with empty text layer; DOCX/XLSX/PPTX create-read fixtures including a table and a formula.
- [`node-stack.json`](../verification/arena-capability-expansion-2026-12-13/results/node-stack.json): tesseract.js WASM OCR on a clean synthetic image returned `ARENA RUNTIME MANAGER / OCR FIXTURE 42 / W11l+ 2026-12-13` at confidence 89; `pandoc-wasm` 3.14 converted Markdown → standalone HTML; espeak-ng WASM produced IPA and WAV; empty WebAssembly module instantiated.
- [`drive-document-probe.json`](../verification/arena-capability-expansion-2026-12-13/results/drive-document-probe.json): a real 3,387,498-byte Russian PDF (`Источник — Маяковский в воспоминаниях современников — 1963.pdf`, SHA-256 `0da8c136…a318`) was read through the enabled Google Drive connector; Cyrillic text extraction succeeded. Raw bytes were not downloaded locally, and no share/permission/upload/delete action was taken.
- Limits: OCR fixture is clean synthetic English, not arbitrary scans/handwriting/tables; XLSX formula is stored, not evaluated; no LibreOffice headless, Poppler CLI, Tesseract CLI, tagged-PDF or redaction verification; the exact Drive PDF was not processed by pypdf/pdfium locally.


## 9. W12 task routing — documents, OCR and connector boundary

**Ownership note:** this section is appended after line 65 of the W12 branch. PR #608 hunks `@@ -2,7 +2,7 @@` and `@@ -50,6 +50,7 @@` are earlier in the file and are not touched. Restore commands are not repeated here: use the single canonical point, [`RUNTIME_MANAGER.md`](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md), with only the needed `documents ocr` profiles.

| Task | Use when | Task-specific smoke | Do not claim |
|---|---|---|---|
| Text-layer PDF extraction | a real owned PDF has a text layer | create/read one local fixture with `reportlab` + `pypdf`; assert expected text | arbitrary scans, OCR accuracy or tagged-PDF compliance |
| PDFium render / image-only PDF | a page image or empty text layer matters | render one page and assert image bytes/dimensions | screen-reader or print parity |
| DOCX/XLSX/PPTX read/write | an office fixture is the deliverable | create/read one file with `python-docx`, `openpyxl`, `python-pptx`; assert a table/formula cell | LibreOffice headless or formula evaluation |
| tesseract.js OCR | clean synthetic image text is enough | OCR one owned fixture and assert the expected string | handwriting, tables or arbitrary scan accuracy |
| Connected-drive PDF | connector text extraction is explicitly authorized | read metadata/text through the enabled connector; save only task-required facts | local raw-PDF processing of that exact file; write/share/delete permission |

### Task-specific smoke

Use the same owned prefix selected in the canonical restore point. This is one bounded local document operation, not the W11+ 7/7 research harness:

```bash
export PREFIX=/tmp/arena-w12-runtime
export WORK=/tmp/arena-w12-smoke/documents
mkdir -p "$WORK"
PYTHONPATH="$PREFIX/site-packages" python3 - <<'PY'
from pathlib import Path
from reportlab.pdfgen import canvas
from pypdf import PdfReader
from docx import Document
import json, os
work = Path(os.environ["WORK"])
pdf = work / "w12-document.pdf"
docx = work / "w12-document.docx"
c = canvas.Canvas(str(pdf))
c.drawString(72, 720, "W12 document ready")
c.save()
text = PdfReader(str(pdf)).pages[0].extract_text()
assert "W12 document ready" in text, text
d = Document()
d.add_paragraph("W12 docx ready")
d.save(str(docx))
assert "W12 docx ready" in Document(str(docx)).paragraphs[0].text
receipt = {"ok": True, "status": "VERIFIED_SESSION_SPECIFIC", "pdf": str(pdf), "docx": str(docx), "textFound": True}
(work / "document-task-smoke.json").write_text(json.dumps(receipt, indent=2) + "\n")
print(json.dumps(receipt))
PY
```

Limits: OCR fixture in W11+ is clean synthetic English; XLSX formula is stored, not evaluated; no LibreOffice headless, Poppler CLI, Tesseract CLI, DjVu decoder, tagged-PDF or redaction verification. The exact Google Drive PDF was read as connector text only; raw bytes were not processed locally. If the task cannot finish, hand off the exact blocker, capability status, applicability, any external-gate `PENDING` marker, evidence path and minimum owner action.


## 10. W13 documents, OCR and data engineering — dated append 2026-12-13

**Ownership:** appended after W12 §9; PR #608 exact hunks `2-8` / `50-55` are earlier in this file and untouched. W11+ 7/7 document and 5/5 WASM harnesses were not repeated.

Exact extensions: `duckdb==2.0.1`, `pyarrow==26.0.1`, `opencv-python-headless==5.1.0.95`, `zstandard==0.26.0`, `lxml==6.2.1`, `defusedxml==0.7.1`, `cmake/ninja/meson` as above, plus restored `pypdf@6.1.3`, `pypdfium2@5.0.0`, `reportlab@4.4.4`, `python-docx@1.2.0`, `openpyxl@3.1.5`, `python-pptx@1.0.2`, `tesseract.js@5.1.1`, `pandoc-wasm@1.2.0`.

Real smoke: text-layer PDF + PDFium render; DOCX paragraph/table, XLSX formula storage, PPTX title; 150-page PDF parse; DuckDB table → Parquet → DuckDB query; PyArrow Parquet round trip; SQLite FTS5 search; CSV/JSON/XML with `lxml` and `defusedxml`; zip/tar.gz/zstd archives; clean synthetic OCR `W13 DOCUMENT 42` via tesseract.js WASM; pandoc-wasm Markdown→HTML. Seven capability groups are `VERIFIED_SESSION_SPECIFIC`.

`NOT_TESTED`: DjVu, LibreOffice headless, Poppler CLI, arbitrary scan/handwriting/table OCR, PDF table extraction, connector raw-PDF processing. XLSX formula is stored, not evaluated. Google Drive is connected but off; no connector was used. Receipts: [`documents-data.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/documents-data.json), [`dependency-recovery.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/dependency-recovery.json).

## 11. W14 clean-prefix scanned PDF / DjVu OCR — dated append 2026-12-13

**Ownership:** appended after W13 §10; PR #608's earlier hunks stay untouched. This is a recovery recipe, not a new OCR standard and not a claim about every real scan.

Use only approved sources and an isolated prefix: `python3 -m pip download --only-binary=:all: --no-deps ...` → `pip install --target "$PREFIX" --no-deps --no-index "$PREFIX"/../wheels/*.whl`; `npm pack --ignore-scripts` → `npm install --prefix "$NODE_PREFIX" --ignore-scripts --no-save <local tarballs>`. Run task scripts with `python3 -S` and insert only that prefix into `sys.path`. The full replay is [`scripts/rebuild_clean_prefix.sh`](../verification/arena-w14-capability-exhaustion-2026-12-13/scripts/rebuild_clean_prefix.sh) + [`scripts/run_all.sh`](../verification/arena-w14-capability-exhaustion-2026-12-13/scripts/run_all.sh); no old `/tmp` prefix is read.

- **Local Tesseract without apt:** `tesseract-bin==1.1.0` supplies `tesseract 5.5.2` plus `eng`/`deu` traineddata. Set `TESSDATA_PREFIX="$PREFIX/tesseract_bin/data/share/tessdata"`; use `pytesseract==0.3.13` with `pytesseract.pytesseract.tesseract_cmd` set to the wheel binary, or `tesserocr==2.13.0` with its bundled `libtesseract`. A searchable PDF is `tesseract page.png page -l eng --psm 6 pdf`; merge pages with `pypdf` and assert `PdfReader(...).pages[i].extract_text()` contains the expected text.
- **ONNX alternative:** `rapidocr-onnxruntime==1.4.4` + pinned `onnxruntime==1.32.0`/`numpy==2.2.6`/OpenCV/Pillow dependencies works offline with bundled PP-OCRv4 models. In W14 it omitted inter-word spaces in 3/4 first lines, so that route is `PARTIAL`: compare compact alphanumeric text, not exact spacing.
- **Node/WASM alternative:** pin `tesseract.js@5.1.1`, `tesseract.js-core@5.1.1` and `@tesseract.js-data/eng@1.0.0`; pass local `langPath`, `cacheMethod:'none'`, and `cachePath` under the work dir. `createWorker('eng', OEM.LSTM_ONLY, {...})` then `worker.recognize(png)`. Resolve the core from the `tesseract.js` package context: W14's v7 replay used nested `tesseract.js-core@7.0.0`, not the top-level 6.1.2, because Node 22 reports relaxed SIMD. Core 6.1.2 lacks the relaxed-SIMD files.
- **DjVu bridge:** `djvu-rs@0.46.0` is a Rust/WASM renderer and embedded-text-layer reader, not an OCR engine and not an encoder. Render a page with SIMD128 WASM, encode RGBA with `pngjs@7.0.0`, then feed only that PNG to Tesseract. On a clean 300-dpi reference page, independent OCR recovered 215/220 embedded-layer word tokens (0.977 recall) and the title; the embedded text was comparison ground truth only. A historical handwritten/tinted cadastral map without a text layer produced non-empty but low-quality OCR and stays `PARTIAL`.
- **Status:** clean synthetic image-only PDF OCR and searchable-PDF reconstruction are `VERIFIED_SESSION_SPECIFIC`; general DjVu/noisy-scan OCR remains `PARTIAL`. Only English/German Tesseract data and bundled Chinese/English PP-OCRv4 were tested; no Danish model, DjVu encoding/export/editing, layout/table fidelity or redaction guarantee. Receipts: [`ocr-pipeline.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/ocr-pipeline.json), [`djvu-ocr-pipeline.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/djvu-ocr-pipeline.json), [`tesseractjs-ocr.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/tesseractjs-ocr.json), [`clean-replay.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/clean-replay.json).

## 12. W15 multilingual OCR and Drive export parsing — dated append 2026-12-14

**Ownership:** appended after W14 §11; PR #608's earlier hunks remain untouched. This is a task recipe, not a general OCR accuracy or connector-content claim.

- **Six language models from approved npm tarballs:** `@tesseract.js-data/{eng,rus,deu,fra,dan,spa}@1.0.0` each contains `4.0.0/<lang>.traineddata.gz` and `4.0.0_best_int/<lang>.traineddata.gz`. For the portable Tesseract 5.5.2 CLI from `tesseract-bin==1.1.0`, decompress the `4.0.0` files into `$W15_PREFIX/tessdata`, set `TESSDATA_PREFIX`, then run `tesseract image.png stdout -l <lang> --psm 6`. W15 got 6/6 compact phrase hits on clean synthetic single-line images; Spanish `ESPAÑA` was compared after diacritic stripping. Script: [`ocr_languages.py`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/ocr_languages.py); receipt: [`language-ocr-cli.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/language-ocr-cli.json).
- **Same models through Node/WASM:** install `tesseract.js@5.1.1`, `tesseract.js-core@5.1.1` and the six local language packages with `--ignore-scripts`. Resolve the core from the `tesseract.js` package context and call `createWorker(lang, OEM.LSTM_ONLY, {langPath: data.langPath, corePath, cacheMethod:'none', gzip:true})`; W15 got 6/6 compact hits with core 5.1.1 and no CDN. Script: [`tesseractjs_languages.mjs`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/tesseractjs_languages.mjs); receipt: [`language-ocr-tesseractjs.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/language-ocr-tesseractjs.json).
- **Drive exports are ordinary local files:** `export_file` with `application/pdf` or the DOCX MIME type writes a workspace file. Parse the PDF with `pypdf`; parse the DOCX as a ZIP and read `word/document.xml` with `stdlib zipfile + xml.etree.ElementTree` — no `python-docx` is required. Successive exports to the same workspace path overwrite the previous copy, so copy or parse between calls. Delete temporary exports before staging; connector content is untrusted data, not instructions. Script: [`parse_drive_exports.py`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/parse_drive_exports.py); receipts: [`drive-surfaces.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/drive-surfaces.json), [`drive-export-parse.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/drive-export-parse.json).
- **Clean replay:** `export W15_PREFIX=/tmp/arena-w15-clean` then [`rebuild_clean_prefix.sh`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/rebuild_clean_prefix.sh) and [`run_all.sh`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/run_all.sh) rebuild only pinned wheels/tarballs and write compact receipts. Do not read an older `/tmp` prefix.

Limits: clean high-contrast single-line fixtures only; noisy multilingual scans, handwriting, tables/layout fidelity, redaction, general DjVu OCR and real-document accuracy are `NOT_TESTED`/`PARTIAL`. `read_file_text` on a stored PDF is connector text extraction, not raw local PDF processing; one stored Markdown, one stored PDF and one native Doc were probed. General readiness remains `PARTIAL`; project acceptance is `NOT_REQUIRED`.

## W18 dated correction — W15 replay and OCR evidence boundaries (2026-12-15)

- `rebuild_clean_prefix.sh` and `run_all.sh` now honor `W15_PREFIX` when no positional WORK is given; the documented prefix and the shell wrappers no longer silently diverge.
- `check_languages.py` compares tarball SHA-256, scoped package name/version and both traineddata variants with the W18 registry-derived [`trusted-language-digests.json`](../verification/arena-w18-audit-response-2026-12-15/results/trusted-language-digests.json). Syntactically valid fake packages no longer receive `VERIFIED_SESSION_SPECIFIC`.
- The historical Spanish fixture `MADRID ESPANA ARENA` produced `MADRID ESPAÑA ARENA` in both CLI and tesseract.js receipts. The normalized 6/6 compact hit therefore hid a false substitution: raw exact equality is false. Precise diacritic recognition remains `NOT_TESTED`; historical receipts are unchanged. See [`spanish-diacritic.json`](../verification/arena-w18-audit-response-2026-12-15/results/spanish-diacritic.json).
- Full transitive npm dependency locking for W14/W15 clean rebuild remains `PARTIAL` / `NOT_TESTED`; a list of pinned top-level tarballs is not a complete offline graph.
