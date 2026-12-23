#!/usr/bin/env python3
"""W14 clean-prefix image-only PDF OCR and searchable-PDF reconstruction.

Four independent local routes are checked on the same rendered page:
1. tesseract-bin CLI + pytesseract;
2. tesserocr's bundled libtesseract;
3. tesseract.js Node/WASM (separate script/receipt);
4. RapidOCR/ONNX Runtime's bundled PP-OCRv4 models.
The CLI also emits a one-page searchable PDF per page; pypdf merges them and
verifies that the expected phrases are now extractable.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from pathlib import Path


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def normalize(text: str) -> str:
    return " ".join(text.replace("\f", " ").split())


def compact(text: str) -> str:
    """Alphanumeric-only comparison; used only for RapidOCR spacing gaps."""
    return "".join(ch.lower() for ch in text if ch.isalnum())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--prefix", default=None, help="isolated Python wheel prefix")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    prefix = Path(args.prefix) if args.prefix else work / "py"
    sys.path.insert(0, str(prefix))
    results = work / "results"
    rendered = work / "rendered"
    ocr_pdfs = work / "ocr-pdfs"
    results.mkdir(parents=True, exist_ok=True)
    rendered.mkdir(parents=True, exist_ok=True)
    ocr_pdfs.mkdir(parents=True, exist_ok=True)

    from PIL import Image  # noqa: F401 - ensures prefix Pillow is used by pypdfium2
    import pypdfium2 as pdfium
    import pytesseract
    from pypdf import PdfReader, PdfWriter
    from rapidocr_onnxruntime import RapidOCR
    import tesserocr

    fixtures = json.loads((work / "fixtures/scan-fixtures.json").read_text(encoding="utf-8"))
    pdf_path = Path(fixtures["mergedPdf"])
    tessdata = prefix / "tesseract_bin/data/share/tessdata"
    tesseract_bin = prefix / "tesseract_bin/data/bin/tesseract"
    os.environ["TESSDATA_PREFIX"] = str(tessdata)
    pytesseract.pytesseract.tesseract_cmd = str(tesseract_bin)
    os.chmod(tesseract_bin, 0o755)

    rapid = RapidOCR()
    pages = []
    pdf = pdfium.PdfDocument(str(pdf_path))
    searchable_inputs = []
    route_hits = {"pytesseract": 0, "tesserocr": 0, "rapidocr": 0, "searchablePdf": 0}
    compact_hits = {"pytesseract": 0, "tesserocr": 0, "rapidocr": 0, "searchablePdf": 0}
    route_seconds = {"pytesseract": 0.0, "tesserocr": 0.0, "rapidocr": 0.0, "tesseractCliPdf": 0.0}

    for index, fixture in enumerate(fixtures["pages"]):
        expected = fixture["phrase"]
        page = pdf[index]
        bitmap = page.render(scale=2.0)
        image = bitmap.to_pil().convert("RGB")
        png = rendered / f"page-{index + 1:02d}.png"
        image.save(png)

        t0 = time.perf_counter()
        py_text = normalize(pytesseract.image_to_string(image, lang="eng", config="--psm 6"))
        route_seconds["pytesseract"] += time.perf_counter() - t0

        t0 = time.perf_counter()
        with tesserocr.PyTessBaseAPI(path=str(tessdata), lang="eng") as api:
            api.SetPageSegMode(tesserocr.PSM.SINGLE_BLOCK)
            api.SetImage(image)
            tessocr_text = normalize(api.GetUTF8Text())
        route_seconds["tesserocr"] += time.perf_counter() - t0

        t0 = time.perf_counter()
        rapid_result, rapid_elapse = rapid(str(png))
        rapid_lines = [str(row[1]) for row in (rapid_result or [])]
        rapid_text = normalize(" ".join(rapid_lines))
        route_seconds["rapidocr"] += time.perf_counter() - t0

        base = ocr_pdfs / f"page-{index + 1:02d}"
        t0 = time.perf_counter()
        proc = subprocess.run(
            [str(tesseract_bin), str(png), str(base), "-l", "eng", "--psm", "6", "pdf"],
            text=True, capture_output=True, timeout=120,
        )
        route_seconds["tesseractCliPdf"] += time.perf_counter() - t0
        searchable_page = Path(str(base) + ".pdf")
        if proc.returncode == 0 and searchable_page.is_file():
            searchable_inputs.append(searchable_page)
            searchable_text = normalize("\n".join(p.extract_text() or "" for p in PdfReader(str(searchable_page)).pages))
        else:
            searchable_text = ""
        stderr = proc.stderr.strip()

        hits = {
            "pytesseract": expected in py_text,
            "tesserocr": expected in tessocr_text,
            "rapidocr": expected in rapid_text,
            "searchablePdf": expected in searchable_text,
        }
        compact_matches = {
            "pytesseract": compact(expected) in compact(py_text),
            "tesserocr": compact(expected) in compact(tessocr_text),
            "rapidocr": compact(expected) in compact(rapid_text),
            "searchablePdf": compact(expected) in compact(searchable_text),
        }
        for route, hit in hits.items():
            route_hits[route] += int(hit)
        for route, hit in compact_matches.items():
            compact_hits[route] += int(hit)
        pages.append({
            "page": index + 1,
            "expected": expected,
            "renderedPng": str(png),
            "renderedSha256": sha256(png),
            "pytesseract": py_text,
            "tesserocr": tessocr_text,
            "rapidocr": rapid_text,
            "rapidocrLines": rapid_lines,
            "rapidocrElapse": rapid_elapse,
            "searchablePdfText": searchable_text,
            "searchablePdfBytes": searchable_page.stat().st_size if searchable_page.is_file() else 0,
            "tesseractCliReturnCode": proc.returncode,
            "tesseractCliStderr": stderr,
            "hits": hits,
            "compactHits": compact_matches,
        })
        page.close()

    searchable = work / "searchable.pdf"
    writer = PdfWriter()
    for pdf_in in searchable_inputs:
        writer.append(str(pdf_in))
    with searchable.open("wb") as fh:
        writer.write(fh)
    searchable_reader = PdfReader(str(searchable))
    merged_text = normalize("\n".join(p.extract_text() or "" for p in searchable_reader.pages))
    all_phrases = all(phrase in merged_text for phrase in fixtures["expectedPhrases"])
    exact_routes_ok = all(route_hits[r] == len(pages) for r in ("pytesseract", "tesserocr", "searchablePdf"))
    compact_routes_ok = compact_hits["rapidocr"] == len(pages)
    pipeline_ok = exact_routes_ok and compact_routes_ok and all_phrases and len(searchable_inputs) == len(pages)
    route_status = {
        "pytesseract": "VERIFIED_SESSION_SPECIFIC" if route_hits["pytesseract"] == len(pages) else "PARTIAL",
        "tesserocr": "VERIFIED_SESSION_SPECIFIC" if route_hits["tesserocr"] == len(pages) else "PARTIAL",
        "rapidocr": "PARTIAL" if compact_hits["rapidocr"] == len(pages) else "BLOCKED",
        "searchablePdf": "VERIFIED_SESSION_SPECIFIC" if route_hits["searchablePdf"] == len(pages) and all_phrases else "PARTIAL",
    }
    receipt = {
        "schemaVersion": "2026-12-13-w14-ocr-pipeline-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if pipeline_ok else "PARTIAL",
        "agent": "Линза-13",
        "prefix": str(prefix),
        "python": sys.version.split()[0],
        "isolatedPythonInvocation": "python3 -S; sys.path.insert(0, prefix)",
        "sourcePdf": str(pdf_path),
        "sourcePdfSha256": sha256(pdf_path),
        "sourcePdfTextChars": fixtures["pypdfExtractedChars"],
        "tesseractBinary": str(tesseract_bin),
        "tessdata": str(tessdata),
        "tesseractVersion": subprocess.check_output([str(tesseract_bin), "--version"], text=True).splitlines()[0],
        "rapidocr": "rapidocr-onnxruntime 1.4.4 bundled PP-OCRv4 models + onnxruntime 1.32.0",
        "searchablePdf": str(searchable),
        "searchablePdfSha256": sha256(searchable),
        "searchablePdfBytes": searchable.stat().st_size,
        "searchablePdfPages": len(searchable_reader.pages),
        "mergedExtractedText": merged_text,
        "allExpectedPhrasesInMergedPdf": all_phrases,
        "routeHits": route_hits,
        "compactRouteHits": compact_hits,
        "routeStatus": route_status,
        "routeSeconds": {k: round(v, 3) for k, v in route_seconds.items()},
        "pages": pages,
        "limits": "Deterministic synthetic clean image-only pages; English and German traineddata only for tesseract-bin, bundled Chinese/English PP-OCRv4 for RapidOCR; RapidOCR omitted inter-word spaces in 3/4 first lines and is PARTIAL with alphanumeric-only comparison, not an exact-spacing OCR route; no noisy real-scan accuracy claim, no DjVu encoding, no OCR redaction guarantee, no system install or CDN.",
    }
    out = Path(args.out) if args.out else results / "ocr-pipeline.json"
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": receipt["status"], "receipt": str(out), "routeHits": route_hits, "searchablePdfPages": receipt["searchablePdfPages"], "allExpectedPhrasesInMergedPdf": all_phrases}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 2


if __name__ == "__main__":
    raise SystemExit(main())
