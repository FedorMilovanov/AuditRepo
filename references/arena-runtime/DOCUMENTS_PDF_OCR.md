# Documents, PDF & OCR — Verified Recipes

**Scope:** reading, rendering, redacting and OCRing PDF/Office documents without system binaries (no `qpdf`, `gs`, `tesseract` CLI, poppler-utils). The authoritative master prompt `ARENA_MAX_ENVIRONMENT_PROMPT.md` governs policy; this module is the runnable detail.

**Verification legend:** `[V5]` 5th-sandbox replay (2026-12-01) · `[PEER]` PR #602 peer sessions · `[EXP]` expectation, not executed · `[EXPECT]` well-understood library semantics, asserted but not measured here.

## 1. PDF triage: text layer vs image-only

- `pypdf` `extract_text()` returning `''` does **not** mean the page is blank; scanned/image-only PDFs have no text layer. Triage before concluding anything. `[EXPECT + PEER]`
  ```python
  from pypdf import PdfReader
  r = PdfReader('doc.pdf')
  texts = [(p.extract_text() or '').strip() for p in r.pages]
  has_text = any(texts)
  for i, t in enumerate(texts):
      print(i, len(t), repr(t[:80]))
  ```
- If there is no text layer: rasterize pages (`pypdfium2` or `mupdf` WASM) and OCR them (§2). `[PEER]`
- Do not "fix" an empty text layer by re-saving with another writer; that rewrites structure without adding content.

## 2. Offline OCR pipeline (`tesseract.js@7.0.0`, Tesseract C++ 5.1.0 in WASM)

`[V5]` — works fully offline; the default code path does not (it fetches worker/language data from CDN, which is blocked).

```bash
TOOL=$(mktemp -d /tmp/arena-ocr-XXXX)
npm install --prefix "$TOOL" --no-audit --no-fund --ignore-scripts \
  tesseract.js@7.0.0 @tesseract.js-data/eng @tesseract.js-data/rus
```

```js
import { createWorker } from 'tesseract.js';
import path from 'node:path';
const langPath = path.join(process.env.TOOL, 'node_modules/@tesseract.js-data');
const worker = await createWorker('eng', 1, {
  langPath,            // local traineddata directory
  gzip: true,          // language file is eng.traineddata.gz
  cacheMethod: 'none', // never write to browser/FS cache
});
const { data } = await worker.recognize(process.env.IMG);
console.log(data.text, 'confidence:', data.confidence);   // e.g. "GOLD 42" confidence ≈ 93–95
await worker.terminate();
```

- Input must be a **raster image** (PNG/JPEG). For PDFs, render first (§1/§3). `[V5]`
- `tesseract.js` embeds Tesseract **5.1.0** compiled to WASM — no system `tesseract` binary required. Verified: offline OCR on a rendered fixture, `confidence=93`. `[V5]`
- Languages live in scoped packages `@tesseract.js-data/<lang>`; copy or reference their `langPath` directory — never `https://tessdata.projectnaptha.com/...`. `[V5]`
- WASM memory grows with image dimensions; downscale giant page renders to ~3000 px width before OCR when text stays legible. `[EXP]`

## 3. PDF structure, assembly & true redaction

- **Assembly/stamping**: `pdf-lib` (pure JS) for merge/split/watermark — operates on bytes, no native deps. `[EXP]`
- **Rendering pages to images**: `pypdfium2` (manylinux wheel, `--only-binary=:all:`) or `mupdf` (WASM). `mupdf` parsed a real PDF and extracted `"hello mupdf"` in the peer run. `[PEER]`
- **True redaction** ≠ drawing black rectangles (overlays leave the text layer/streams extractable and selectable). True redaction requires applying redaction annotations to the content stream (MuPDF `applyRedactions`-style flow), then verifying with (a) `extract_text()` on the saved file and (b) pixel-diff of the redacted region against the original raster. The overlay-only failure mode is the classic way "redacted" documents leak secrets. `[EXP + established semantics]`; the MuPDF redaction round-trip itself was **not independently replayed** — verify on a throwaway copy before relying on it for sensitive data.
- **ImageMagick cannot route PDFs here**: `/etc/ImageMagick-6/policy.xml` blocks the PS/PDF/EPS coders and Ghostscript is absent → `convert` fails with `attempt to perform an operation not allowed by the security policy`. Use `pypdfium2`/`mupdf` instead. `[PEER + filesystem policy present]`

## 4. Office documents & markup conversion

| Task | Path | Notes |
|---|---|---|
| `.docx` → text/HTML | `mammoth` (npm) | pure JS, offline `[EXP]` |
| `.docx` programmatic edit | `docx` (npm) | create/patch, not parse `[EXP]` |
| `.xlsx` read | `xlsx` (npm) or `openpyxl` (pip) | large files: read ranges/columns only `[EXP]` |
| Pandoc without `pandoc` | `pandoc-wasm` (npm) | AST/convert in WASM |

**Pandoc-WASM `-o` trap (peer-reported):** passing `-o out.ext` suppresses the default stdout output **and** writes the file to the JS virtual FS, not the host disk — unless you read the `files` map from the result object. Call pandoc without `-o` and capture stdout, or read the returned `files` object. `[PEER]`

## 5. Shaping, barcodes, international text

- **Complex shaping (Arabic/Indic/CJK ligatures)** in pure-JS renderers: use `harfbuzzjs` to shape before rasterizing; naive canvas `fillText` skips OpenType shaping and produces broken joining. `[PEER]`
- **Barcode/QR detection**: `zxing-wasm` / `@zxing/library` decode from raster; nothing decodes barcodes from vector paths directly — rasterize first. `[PEER]`
- Missing glyph coverage (CJK/RTL/emoji) renders silent `.notdef` tofu boxes **without throwing**; always eyeball output or diff against a known-good render (see [`MEDIA_AUDIO_VIDEO_FONTS.md`](MEDIA_AUDIO_VIDEO_FONTS.md) §3). `[V5 for 6-font census; tofu behavior EXP]`

## 6. Quick decision table

| Goal | Do this | Avoid |
|---|---|---|
| Extract text | `pypdf` loop, check per-page length | assuming empty text = blank |
| Scanned PDF → text | rasterize (`pypdfium2`) → `tesseract.js` with local `langPath` | `extract_text()` retry loops |
| Redact secrets | stream-level redaction (MuPDF) + text + pixel verification | black rectangle overlays |
| Merge/stamp | `pdf-lib` | ghostscript/poppler (absent) |
| Convert markup | `pandoc-wasm` capturing stdout / `files` map | `-o file.ext` then looking on disk |
