#!/usr/bin/env python3
"""Parse temporary Google Drive PDF/DOCX exports with local libraries only.

The connector itself writes an export into the workspace; this script does not
call the connector. It accepts paths to those temporary copies, parses them,
records checksums, and never copies Drive content into the repository.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--prefix", default="/tmp/arena-w15-clean")
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--docx", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    sys.path.insert(0, str(Path(args.prefix) / "py"))
    from pypdf import PdfReader

    pdf = Path(args.pdf)
    docx = Path(args.docx)
    reader = PdfReader(str(pdf))
    pdf_text = "\n".join((page.extract_text() or "") for page in reader.pages)
    with ZipFile(docx) as zf:
        xml = zf.read("word/document.xml")
        entries = len(zf.namelist())
    root = ET.fromstring(xml)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    docx_text = "".join(node.text or "" for node in root.findall(".//w:t", ns))
    terms = ["ARENA TEAM HUB", "OWNER OVERRIDE", "ЁЛКА БУДЕТ"]
    receipt = {
        "schemaVersion": "2026-12-14-w15-drive-export-parse-1",
        "status": "VERIFIED_SESSION_SPECIFIC",
        "pdf": {
            "bytes": pdf.stat().st_size,
            "sha256": sha256(pdf),
            "pages": len(reader.pages),
            "textChars": len(pdf_text.strip()),
            "termsFound": [t for t in terms if t in pdf_text],
        },
        "docx": {
            "bytes": docx.stat().st_size,
            "sha256": sha256(docx),
            "magic": docx.read_bytes()[:4].hex(),
            "zipEntries": entries,
            "documentXmlBytes": len(xml),
            "textChars": len(docx_text),
            "termsFound": [t for t in terms if t in docx_text],
            "parser": "stdlib zipfile + xml.etree.ElementTree",
        },
        "limits": "Two temporary exports of one native Google Doc; connector text extraction, exact raw source bytes, permissions, images and embedded objects were not inferred. Delete the temporary copies after parsing.",
    }
    ok = len(receipt["pdf"]["termsFound"]) == 3 and len(receipt["docx"]["termsFound"]) == 3 and receipt["docx"]["magic"] == "504b0304"
    receipt["status"] = "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL"
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
