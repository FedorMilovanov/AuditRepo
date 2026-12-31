#!/usr/bin/env python3
"""Check W15 Google Drive evidence integrity and honesty constraints.

This is an offline evidence checker: it does not call the connector. It ensures
the evidence record distinguishes connector text extraction, exact stored bytes
and temporary workspace exports, and that no Drive content was committed.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "results" / "drive-surfaces.json"


def main() -> int:
    data = json.loads(EVIDENCE.read_text(encoding="utf-8"))
    checks = {
        "connector_enabled": data.get("connectorState") == "enabled",
        "status_session_specific": data.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "three_pdfs": data["searchFiles"]["totalCount"] == 3 and len(data["searchFiles"]["pdfFiles"]) == 3,
        "stored_markdown_bytes_and_hash": (
            data["storedMarkdown"]["downloadFile"]["bytes"] == data["storedMarkdown"]["size"]
            and data["storedMarkdown"]["downloadFile"]["sha256"] == data["storedMarkdown"]["getFile"]["sha256Checksum"]
        ),
        "connector_extraction_truncated": data["storedPdf"]["readFileText"]["truncated"] is True,
        "native_pdf_and_docx_parsed": (
            data["nativeDocExports"]["applicationPdf"]["pages"] == 7
            and data["nativeDocExports"]["docx"]["magic"] == "PK\\x03\\x04"
            and len(data["nativeDocExports"]["docx"]["termsFound"]) == 3
        ),
        "no_drive_content_committed": not (ROOT.parents[1] / "google_drive").exists(),
        "limits_recorded": "limits" in data and "general Drive OCR" in data["limits"],
    }
    ok = all(checks.values())
    print(json.dumps({"status": "PASS" if ok else "FAIL", "checks": checks}, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
