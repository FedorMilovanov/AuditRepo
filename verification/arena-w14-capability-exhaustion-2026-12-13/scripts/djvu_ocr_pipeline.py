#!/usr/bin/env python3
"""W14: DjVu -> local WASM render -> PNG -> independent local OCR.

The embedded DjVu text layer, when present, is used ONLY as comparison ground
truth. Tesseract receives the rendered PNG, never the embedded text. The second
fixture has no text layer and a difficult historical handwritten map; its OCR is
recorded as PARTIAL rather than promoted to a general accuracy claim.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def normalize(text: str) -> str:
    return " ".join(text.replace("\f", " ").split())


def word_tokens(text: str) -> set[str]:
    return set(re.findall(r"[A-Za-z]{4,}", text.lower()))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--prefix", default=None)
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    prefix = Path(args.prefix) if args.prefix else work / "py"
    sys.path.insert(0, str(prefix))
    results = work / "results"
    results.mkdir(parents=True, exist_ok=True)

    from PIL import Image
    import pytesseract
    from pypdf import PdfReader
    import tesserocr

    tessdata = prefix / "tesseract_bin/data/share/tessdata"
    tesseract_bin = prefix / "tesseract_bin/data/bin/tesseract"
    os.environ["TESSDATA_PREFIX"] = str(tessdata)
    pytesseract.pytesseract.tesseract_cmd = str(tesseract_bin)
    os.chmod(tesseract_bin, 0o755)

    render_files = [results / "djvu-render.json", results / "djvu-render-big.json"]
    cases = []
    for render_file in render_files:
        render = json.loads(render_file.read_text(encoding="utf-8"))
        png = Path(render["pngPath"])
        embedded = render.get("embeddedText") or ""
        psm = 3 if embedded else 11
        image = Image.open(png).convert("RGB")
        t0 = time.perf_counter()
        py_text = normalize(pytesseract.image_to_string(image, lang="eng", config=f"--psm {psm}"))
        py_seconds = time.perf_counter() - t0

        t0 = time.perf_counter()
        with tesserocr.PyTessBaseAPI(path=str(tessdata), lang="eng") as api:
            api.SetPageSegMode(tesserocr.PSM.AUTO if embedded else tesserocr.PSM.SPARSE_TEXT)
            api.SetImage(image)
            tessocr_text = normalize(api.GetUTF8Text())
        tessocr_seconds = time.perf_counter() - t0

        embedded_tokens = word_tokens(embedded)
        ocr_tokens = word_tokens(py_text)
        overlap = embedded_tokens & ocr_tokens
        recall = round(len(overlap) / len(embedded_tokens), 3) if embedded_tokens else None
        title = "Lizardtech DjVu Reference"
        title_hit = title.lower() in py_text.lower()

        searchable_pdf = None
        searchable_text = None
        if embedded:
            base = work / "djvu-searchable"
            proc = subprocess.run(
                [str(tesseract_bin), str(png), str(base), "-l", "eng", "--psm", "3", "pdf"],
                text=True, capture_output=True, timeout=180,
            )
            candidate = Path(str(base) + ".pdf")
            if proc.returncode == 0 and candidate.is_file():
                searchable_pdf = str(candidate)
                searchable_text = normalize("\n".join(p.extract_text() or "" for p in PdfReader(str(candidate)).pages))

        if embedded:
            case_status = "VERIFIED_SESSION_SPECIFIC" if (recall is not None and recall >= 0.9 and title_hit and searchable_text and title in searchable_text) else "PARTIAL"
            note = "Clean reference page; embedded text layer used only as independent comparison ground truth."
        else:
            case_status = "PARTIAL" if len(py_text.strip()) > 0 else "BLOCKED"
            note = "Historical handwritten/tinted cadastral map with no embedded text layer; only eng/deu traineddata available. Non-empty OCR is not an accuracy claim."

        cases.append({
            "case": render_file.stem,
            "status": case_status,
            "source": render["source"],
            "sourceSha256": sha256(Path(render["source"])),
            "renderReceipt": str(render_file),
            "renderedPng": str(png),
            "renderedPngSha256": sha256(png),
            "renderedPngBytes": png.stat().st_size,
            "width": render["width"],
            "height": render["height"],
            "dpi": render["dpi"],
            "wasmVariant": render["wasmVariant"],
            "embeddedTextLength": render["embeddedTextLength"],
            "psm": psm,
            "pytesseractSeconds": round(py_seconds, 3),
            "pytesseractText": py_text,
            "tesserocrSeconds": round(tessocr_seconds, 3),
            "tesserocrText": tessocr_text,
            "embeddedTokenCount": len(embedded_tokens),
            "ocrTokenCount": len(ocr_tokens),
            "overlapTokenCount": len(overlap),
            "embeddedTokenRecall": recall,
            "titlePhraseHit": title_hit if embedded else None,
            "searchablePdf": searchable_pdf,
            "searchablePdfBytes": Path(searchable_pdf).stat().st_size if searchable_pdf else None,
            "searchablePdfContainsTitle": (title in (searchable_text or "")) if embedded else None,
            "note": note,
        })

    tesseractjs_files = {
        "syntheticPdfPage": results / "tesseractjs-ocr.json",
        "djvuRenderedSpecPage": results / "tesseractjs-djvu-ocr.json",
    }
    tesseractjs = {}
    for key, path in tesseractjs_files.items():
        if path.is_file():
            receipt = json.loads(path.read_text(encoding="utf-8"))
            tesseractjs[key] = {"receipt": str(path), "status": receipt["status"], "expected": receipt["expected"], "elapsedSeconds": receipt["elapsedSeconds"]}

    spec_ok = cases[0]["status"] == "VERIFIED_SESSION_SPECIFIC"
    receipt = {
        "schemaVersion": "2026-12-13-w14-djvu-ocr-1",
        "status": "PARTIAL",
        "agent": "Линза-13",
        "prefix": str(prefix),
        "isolatedPythonInvocation": "python3 -S; sys.path.insert(0, prefix)",
        "tesseractBinary": str(tesseract_bin),
        "tessdata": str(tessdata),
        "renderer": "djvu-rs@0.46.0 SIMD128 WASM -> pngjs@7.0.0 PNG",
        "independentGroundTruth": "Embedded DjVu text layer is not passed to OCR; it is used only for token-recall comparison.",
        "tesseractjs": tesseractjs,
        "cases": cases,
        "limits": "Clean reference-page OCR is verified in this session; general noisy/handwritten/scanned DjVu OCR remains PARTIAL. Only eng/deu traineddata from tesseract-bin and English tesseract.js data are local. djvu-rs does not encode, export or edit DjVu; no Danish model, no layout/table fidelity claim, no real-world accuracy guarantee.",
    }
    out = Path(args.out) if args.out else results / "djvu-ocr-pipeline.json"
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": receipt["status"], "receipt": str(out), "specOk": spec_ok, "caseStatuses": [c["status"] for c in cases], "specTokenRecall": cases[0]["embeddedTokenRecall"]}, ensure_ascii=False))
    return 0 if spec_ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
