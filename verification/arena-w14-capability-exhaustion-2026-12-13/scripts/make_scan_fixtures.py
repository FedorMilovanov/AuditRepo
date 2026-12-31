#!/usr/bin/env python3
"""Create deterministic synthetic image-only PDF pages for W14 OCR smokes.

This is a *synthetic* scan: text is drawn into a PNG and only the bitmap is
embedded in the PDF. It proves that the local OCR pipeline works on an
image-only document; it is not evidence about noisy real-world scans.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


PHRASES = [
    "ARENA W14 OCR 2026",
    "CLEAN PREFIX REPLAY 42",
    "SCANNED PAGE THREE",
    "LOCAL DJVU OCR ROUTE",
]
FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pick_font(explicit: str | None) -> tuple[str, str]:
    if explicit:
        return explicit, "explicit"
    for p in FONT_CANDIDATES:
        if Path(p).is_file():
            return p, "system-dejavu"
    return "", "pillow-default"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--prefix", default=None, help="isolated Python wheel prefix")
    ap.add_argument("--font", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    prefix = Path(args.prefix) if args.prefix else work / "py"
    sys.path.insert(0, str(prefix))
    from PIL import Image, ImageDraw, ImageFont
    from pypdf import PdfReader, PdfWriter
    from reportlab.lib.utils import ImageReader
    from reportlab.pdfgen import canvas
    out = work / "fixtures"
    pages = out / "pages"
    pages.mkdir(parents=True, exist_ok=True)
    font_path, font_kind = pick_font(args.font)
    font = ImageFont.truetype(font_path, 58) if font_path else ImageFont.load_default()

    records = []
    single_pdfs = []
    for idx, phrase in enumerate(PHRASES, 1):
        png = pages / f"page-{idx:02d}.png"
        image = Image.new("RGB", (1600, 900), "white")
        draw = ImageDraw.Draw(image)
        draw.rectangle((24, 24, 1575, 875), outline=(215, 215, 215), width=3)
        draw.text((105, 300), phrase, fill=(0, 0, 0), font=font)
        draw.text((105, 410), f"SYNTHETIC IMAGE ONLY PAGE {idx:02d}", fill=(0, 0, 0), font=font)
        image.save(png, format="PNG", optimize=False)
        pdf = pages / f"page-{idx:02d}.pdf"
        c = canvas.Canvas(str(pdf), pagesize=(612, 344.25), invariant=1)
        c.drawImage(ImageReader(image), 0, 0, width=612, height=344.25)
        c.showPage()
        c.save()
        single_pdfs.append(pdf)
        records.append({
            "page": idx,
            "phrase": phrase,
            "png": str(png),
            "pngSha256": sha256(png),
            "pngBytes": png.stat().st_size,
            "pdf": str(pdf),
            "pdfSha256": sha256(pdf),
        })

    merged = out / "scanned.pdf"
    writer = PdfWriter()
    for pdf in single_pdfs:
        writer.append(str(pdf))
    with merged.open("wb") as fh:
        writer.write(fh)
    reader = PdfReader(str(merged))
    extracted = "\n".join((page.extract_text() or "") for page in reader.pages)
    receipt = {
        "schemaVersion": "2026-12-13-w14-scan-fixtures-1",
        "syntheticScan": True,
        "fontPath": font_path,
        "fontKind": font_kind,
        "pageCount": len(reader.pages),
        "mergedPdf": str(merged),
        "mergedPdfSha256": sha256(merged),
        "mergedPdfBytes": merged.stat().st_size,
        "pypdfExtractedChars": len(extracted.strip()),
        "pypdfExtractedText": extracted.strip(),
        "expectedPhrases": PHRASES,
        "textLayerAbsent": all(p not in extracted for p in PHRASES),
        "pages": records,
    }
    (out / "scan-fixtures.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "VERIFIED_SESSION_SPECIFIC" if receipt["textLayerAbsent"] else "PARTIAL", "fixtures": str(out / "scan-fixtures.json"), "pageCount": receipt["pageCount"], "pypdfExtractedChars": receipt["pypdfExtractedChars"]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
