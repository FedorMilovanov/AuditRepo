#!/usr/bin/env python3
"""Create deterministic W15 multilingual OCR fixtures in a clean prefix.

Uses only Pillow from the isolated Python prefix and a system DejaVu font if
available. The receipt records the exact font path and SHA-256 so a different
sandbox does not silently produce a different fixture. No fixture is committed.
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
from pathlib import Path

PREFIX = Path(os.environ.get("W15_PREFIX", "/tmp/arena-w15-clean"))
sys.path.insert(0, str(PREFIX / "py"))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

WORK = PREFIX
IMG = WORK / "lang-images"
RESULTS = WORK / "results"
IMG.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)
FONT_CANDIDATES = [
    Path(os.environ["W15_FONT"]) if os.environ.get("W15_FONT") else None,
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    PREFIX / "py" / "reportlab" / "fonts" / "Vera.ttf",
]
FONT = next((p for p in FONT_CANDIDATES if p and p.is_file()), None)
if not FONT:
    raise SystemExit("No suitable TTF font found; set W15_FONT")
font = ImageFont.truetype(str(FONT), 64)
PHRASES = {
    "eng": "W15 ENGLISH OCR",
    "rus": "МОСКВА ПАРИЖ АРЕНА",
    "deu": "DEUTSCHLAND BERLIN ARENA",
    "fra": "PARIS FRANCE ARENE",
    "dan": "KOBENHAVN DANMARK ARENA",
    "spa": "MADRID ESPANA ARENA",
}
rows = []
for lang, phrase in PHRASES.items():
    image = Image.new("RGB", (1600, 300), "white")
    ImageDraw.Draw(image).text((40, 80), phrase, font=font, fill="black")
    path = IMG / f"{lang}.png"
    image.save(path)
    rows.append({
        "language": lang,
        "expected": phrase,
        "image": str(path),
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    })
receipt = {
    "schemaVersion": "2026-12-14-w15-language-fixtures-1",
    "status": "VERIFIED_SESSION_SPECIFIC",
    "font": str(FONT),
    "fontSha256": hashlib.sha256(FONT.read_bytes()).hexdigest(),
    "fontSize": 64,
    "imageSize": [1600, 300],
    "rows": rows,
    "limits": "Clean high-contrast synthetic text; no noisy scan, handwriting, table/layout, diacritic-normalization or real-document accuracy claim.",
}
(RESULTS / "language-fixtures.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(receipt, ensure_ascii=False, indent=2))
