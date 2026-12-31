#!/usr/bin/env python3
"""W18: record the W15 Spanish normalized-hit false substitution boundary."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w18_common import ROOT, now, write_receipt  # noqa: E402

CLI = ROOT / "verification/arena-w15-capability-continuation-2026-12-14/results/language-ocr-cli.json"
JS = ROOT / "verification/arena-w15-capability-continuation-2026-12-14/results/language-ocr-tesseractjs.json"


def spanish_row(path: Path):
    d = json.loads(path.read_text(encoding="utf-8"))
    return next(r for r in d["rows"] if r["language"] == "spa")


def main() -> int:
    rows = {"cli": spanish_row(CLI), "tesseractjs": spanish_row(JS)}
    evidence = {}
    for name, r in rows.items():
        raw = r["text"] == r["expected"]
        evidence[name] = {
            "expected": r["expected"],
            "observed": r["text"],
            "rawExactHit": raw,
            "normalizedDiacriticStrippedHit": r.get("exactDiacriticStrippedHit"),
            "compactHit": r.get("compactHit"),
            "falseSubstitution": (not raw) and bool(r.get("compactHit")),
        }
    ok = all(
        not e["rawExactHit"] and e["normalizedDiacriticStrippedHit"] and e["compactHit"] and e["falseSubstitution"]
        for e in evidence.values()
    )
    receipt = {
        "schemaVersion": "2026-12-15-w18-spanish-diacritic-1",
        "status": "PARTIAL" if ok else "NOT_REPRODUCIBLE",
        "generatedAt": now(),
        "finding": "W16-AUDIT-11",
        "evidence": evidence,
        "interpretation": "The historical Spanish fixture had no Ñ in the source image, but both OCR receipts observed ESPAÑA. The normalized 6/6 compact hit therefore is not literal Spanish recognition evidence; raw exact equality is false.",
        "limits": "Historical receipts are preserved unchanged; precise diacritic recognition remains NOT_TESTED for these fixtures.",
    }
    write_receipt("spanish-diacritic.json", receipt)
    print(json.dumps({"status": receipt["status"], "evidence": evidence}, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
